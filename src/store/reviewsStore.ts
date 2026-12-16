import { create } from "zustand";
import type { Review } from "../types/domain";
import { supabase } from "../lib/supabaseClient";
import { useAuthStore } from "./authStore";

interface RatingSummary {
  average: number;
  count: number;
}

// A stable reference for "no ratings yet" — a selector that instead falls
// back to a fresh `{ average: 0, count: 0 }` literal on every call makes
// useSyncExternalStore think the snapshot changed every render, causing an
// infinite re-render loop.
export const ZERO_RATING: RatingSummary = { average: 0, count: 0 };

interface ReviewRow {
  id: string;
  customer_id: string;
  rating: number;
  comment: string;
  is_hidden_by_seller: boolean;
  seller_reply: string | null;
  seller_replied_at: string | null;
  created_at: string;
}

// profiles.display_name is locked down by RLS to "own row or admin" — a
// plain visitor reading someone else's review gets nothing back from a
// `customer:profiles(display_name)` embed (confirmed directly: it comes
// back null). public_customer_names is a dedicated, narrow view that's
// safe to expose to anyone, so author names are resolved through it with a
// separate lookup instead of relying on an embed that RLS would block.
async function resolveAuthorNames(customerIds: string[]): Promise<Map<string, string>> {
  const uniqueIds = [...new Set(customerIds)];
  if (uniqueIds.length === 0) return new Map();
  const { data } = await supabase.from("public_customer_names").select("id, display_name").in("id", uniqueIds);
  return new Map((data ?? []).map((r) => [r.id, r.display_name ?? "عميل قَرِّب"]));
}

function mapRows(rows: ReviewRow[], names: Map<string, string>): Review[] {
  return rows
    .filter((r) => !r.is_hidden_by_seller)
    .map((row) => ({
      id: row.id,
      authorName: names.get(row.customer_id) ?? "عميل قَرِّب",
      customerId: row.customer_id,
      rating: row.rating,
      comment: row.comment,
      date: row.created_at.slice(0, 10),
      sellerReply: row.seller_reply ?? undefined,
      sellerRepliedAt: row.seller_replied_at ?? undefined,
    }));
}

const REVIEW_SELECT_COLUMNS = "id, customer_id, rating, comment, is_hidden_by_seller, seller_reply, seller_replied_at, created_at";

export type ReviewsLoadStatus = "loading" | "success" | "error";

export interface SellerReview {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  date: string;
  isHidden: boolean;
  sellerReply?: string;
  /** Only set for a product review — which of the seller's products it's on. */
  productName?: string;
}

interface SellerProductReviewRow extends ReviewRow {
  product: { name: string } | null;
}

export interface MyReview {
  id: string;
  kind: "project" | "product";
  /** project_id or product_id — what editProjectReview/editProductReview need. */
  targetId: string;
  targetName: string;
  href: string;
  rating: number;
  comment: string;
  date: string;
  sellerReply?: string;
  sellerRepliedAt?: string;
}

interface MyProjectReviewRow {
  id: string;
  project_id: string;
  rating: number;
  comment: string;
  seller_reply: string | null;
  seller_replied_at: string | null;
  created_at: string;
  project: { name: string; slug: string } | null;
}

interface MyProductReviewRow {
  id: string;
  product_id: string;
  rating: number;
  comment: string;
  seller_reply: string | null;
  seller_replied_at: string | null;
  created_at: string;
  product: { name: string; project: { slug: string } | null } | null;
}

interface ReviewsState {
  projectRatings: Record<string, RatingSummary>;
  productRatings: Record<string, RatingSummary>;
  projectReviews: Record<string, Review[]>;
  productReviews: Record<string, Review[]>;
  /** Per project/product load state of the lists above, so the page can show
   * a skeleton while loading and a retry on failure — never "no reviews yet"
   * before the reviews have actually been fetched. */
  projectReviewsStatus: Record<string, ReviewsLoadStatus>;
  productReviewsStatus: Record<string, ReviewsLoadStatus>;

  // Global, cheap lookup tables for every card's star rating — fetched once
  // at app bootstrap alongside projects/products, mirroring that pattern.
  fetchRatingSummaries: () => Promise<void>;
  // The full review list for one project/product, fetched lazily when its
  // shop/product page actually needs it (never globally — could be large).
  fetchProjectReviews: (projectId: string) => Promise<void>;
  fetchProductReviews: (productId: string) => Promise<void>;

  addProjectReview: (projectId: string, input: { rating: number; comment: string }) => Promise<void>;
  addProductReview: (productId: string, input: { rating: number; comment: string }) => Promise<void>;
  editProjectReview: (projectId: string, reviewId: string, input: { rating: number; comment: string }) => Promise<void>;
  editProductReview: (productId: string, reviewId: string, input: { rating: number; comment: string }) => Promise<void>;

  // Seller moderation: unlike the public fetch functions above, these never
  // filter out seller-hidden reviews — the seller needs to see them to be
  // able to unhide them again.
  sellerProjectReviews: SellerReview[];
  sellerProductReviews: SellerReview[];
  fetchSellerReviews: (projectId: string) => Promise<void>;
  toggleProjectReviewHidden: (reviewId: string) => Promise<void>;
  toggleProductReviewHidden: (reviewId: string) => Promise<void>;
  replyToProjectReview: (reviewId: string, reply: string) => Promise<void>;
  replyToProductReview: (reviewId: string, reply: string) => Promise<void>;

  // The signed-in customer's own reviews, across every project/product she's
  // reviewed — shown on her account page so she can review/edit them, and so
  // the header can tell her when a reply has come in.
  myReviews: MyReview[];
  fetchMyReviews: () => Promise<void>;
}

export const useReviewsStore = create<ReviewsState>()((set, get) => ({
  projectRatings: {},
  productRatings: {},
  projectReviews: {},
  productReviews: {},
  projectReviewsStatus: {},
  productReviewsStatus: {},
  sellerProjectReviews: [],
  sellerProductReviews: [],
  myReviews: [],

  fetchRatingSummaries: async () => {
    const [{ data: projectSummaries }, { data: productSummaries }] = await Promise.all([
      supabase.from("project_rating_summary").select("project_id, average_rating, review_count"),
      supabase.from("product_rating_summary").select("product_id, average_rating, review_count"),
    ]);
    set({
      projectRatings: Object.fromEntries(
        (projectSummaries ?? []).map((r) => [r.project_id, { average: Number(r.average_rating), count: r.review_count }])
      ),
      productRatings: Object.fromEntries(
        (productSummaries ?? []).map((r) => [r.product_id, { average: Number(r.average_rating), count: r.review_count }])
      ),
    });
  },

  fetchProjectReviews: async (projectId) => {
    if (!get().projectReviews[projectId]) {
      set({ projectReviewsStatus: { ...get().projectReviewsStatus, [projectId]: "loading" } });
    }
    const { data, error } = await supabase
      .from("project_reviews")
      .select(REVIEW_SELECT_COLUMNS)
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });
    if (!error && data) {
      const rows = data as unknown as ReviewRow[];
      // A seller "hiding" a review only hides its text from public display —
      // it still counts toward the average, which is why that filter lives
      // in mapRows (display list) and never touches fetchRatingSummaries.
      const names = await resolveAuthorNames(rows.map((r) => r.customer_id));
      set({
        projectReviews: { ...get().projectReviews, [projectId]: mapRows(rows, names) },
        projectReviewsStatus: { ...get().projectReviewsStatus, [projectId]: "success" },
      });
    } else if (!get().projectReviews[projectId]) {
      set({ projectReviewsStatus: { ...get().projectReviewsStatus, [projectId]: "error" } });
    }
  },

  fetchProductReviews: async (productId) => {
    if (!get().productReviews[productId]) {
      set({ productReviewsStatus: { ...get().productReviewsStatus, [productId]: "loading" } });
    }
    const { data, error } = await supabase
      .from("product_reviews")
      .select(REVIEW_SELECT_COLUMNS)
      .eq("product_id", productId)
      .order("created_at", { ascending: false });
    if (!error && data) {
      const rows = data as unknown as ReviewRow[];
      const names = await resolveAuthorNames(rows.map((r) => r.customer_id));
      set({
        productReviews: { ...get().productReviews, [productId]: mapRows(rows, names) },
        productReviewsStatus: { ...get().productReviewsStatus, [productId]: "success" },
      });
    } else if (!get().productReviews[productId]) {
      set({ productReviewsStatus: { ...get().productReviewsStatus, [productId]: "error" } });
    }
  },

  addProjectReview: async (projectId, input) => {
    const customerId = useAuthStore.getState().currentCustomerId;
    if (!customerId) throw new Error("not_signed_in");
    const { error } = await supabase
      .from("project_reviews")
      .insert({ project_id: projectId, customer_id: customerId, rating: input.rating, comment: input.comment });
    if (error) throw error;
    await Promise.all([get().fetchProjectReviews(projectId), get().fetchRatingSummaries()]);
  },

  addProductReview: async (productId, input) => {
    const customerId = useAuthStore.getState().currentCustomerId;
    if (!customerId) throw new Error("not_signed_in");
    const { error } = await supabase
      .from("product_reviews")
      .insert({ product_id: productId, customer_id: customerId, rating: input.rating, comment: input.comment });
    if (error) throw error;
    await Promise.all([get().fetchProductReviews(productId), get().fetchRatingSummaries()]);
  },

  editProjectReview: async (projectId, reviewId, input) => {
    const { error } = await supabase.rpc("customer_edit_review", {
      p_review_type: "project",
      p_review_id: reviewId,
      p_rating: input.rating,
      p_comment: input.comment,
    });
    if (error) throw error;
    await Promise.all([get().fetchProjectReviews(projectId), get().fetchRatingSummaries()]);
  },

  editProductReview: async (productId, reviewId, input) => {
    const { error } = await supabase.rpc("customer_edit_review", {
      p_review_type: "product",
      p_review_id: reviewId,
      p_rating: input.rating,
      p_comment: input.comment,
    });
    if (error) throw error;
    await Promise.all([get().fetchProductReviews(productId), get().fetchRatingSummaries()]);
  },

  fetchSellerReviews: async (projectId) => {
    const [{ data: projectRows, error: projectError }, { data: productRows, error: productError }] = await Promise.all([
      supabase
        .from("project_reviews")
        .select(REVIEW_SELECT_COLUMNS)
        .eq("project_id", projectId)
        .order("created_at", { ascending: false }),
      supabase
        .from("product_reviews")
        .select(`${REVIEW_SELECT_COLUMNS}, product:products!inner(name, project_id)`)
        .eq("product.project_id", projectId)
        .order("created_at", { ascending: false }),
    ]);

    const projRows = (projectRows ?? []) as unknown as ReviewRow[];
    const prodRows = (productRows ?? []) as unknown as SellerProductReviewRow[];
    // Thrown (not swallowed) so the dashboard can show a retry instead of "no reviews".
    if (projectError || productError) throw projectError ?? productError;

    const names = await resolveAuthorNames([...projRows, ...prodRows].map((r) => r.customer_id));

    set({
      sellerProjectReviews: projRows.map((row) => ({
        id: row.id,
        authorName: names.get(row.customer_id) ?? "عميل قَرِّب",
        rating: row.rating,
        comment: row.comment,
        date: row.created_at.slice(0, 10),
        isHidden: row.is_hidden_by_seller,
        sellerReply: row.seller_reply ?? undefined,
      })),
      sellerProductReviews: prodRows.map((row) => ({
        id: row.id,
        authorName: names.get(row.customer_id) ?? "عميل قَرِّب",
        rating: row.rating,
        comment: row.comment,
        date: row.created_at.slice(0, 10),
        isHidden: row.is_hidden_by_seller,
        sellerReply: row.seller_reply ?? undefined,
        productName: row.product?.name,
      })),
    });
  },

  toggleProjectReviewHidden: async (reviewId) => {
    const current = get().sellerProjectReviews.find((r) => r.id === reviewId);
    if (!current) return;
    const { error } = await supabase
      .from("project_reviews")
      .update({ is_hidden_by_seller: !current.isHidden })
      .eq("id", reviewId);
    if (error) throw error;
    // Hiding only affects public display of the text, never the average
    // (that's the whole point — a seller can't game her rating this way),
    // so there's no rating summary to refresh here.
    set({
      sellerProjectReviews: get().sellerProjectReviews.map((r) => (r.id === reviewId ? { ...r, isHidden: !r.isHidden } : r)),
    });
  },

  toggleProductReviewHidden: async (reviewId) => {
    const current = get().sellerProductReviews.find((r) => r.id === reviewId);
    if (!current) return;
    const { error } = await supabase
      .from("product_reviews")
      .update({ is_hidden_by_seller: !current.isHidden })
      .eq("id", reviewId);
    if (error) throw error;
    set({
      sellerProductReviews: get().sellerProductReviews.map((r) => (r.id === reviewId ? { ...r, isHidden: !r.isHidden } : r)),
    });
  },

  replyToProjectReview: async (reviewId, reply) => {
    const { error } = await supabase
      .from("project_reviews")
      .update({ seller_reply: reply, seller_replied_at: new Date().toISOString() })
      .eq("id", reviewId);
    if (error) throw error;
    set({
      sellerProjectReviews: get().sellerProjectReviews.map((r) => (r.id === reviewId ? { ...r, sellerReply: reply } : r)),
    });
  },

  replyToProductReview: async (reviewId, reply) => {
    const { error } = await supabase
      .from("product_reviews")
      .update({ seller_reply: reply, seller_replied_at: new Date().toISOString() })
      .eq("id", reviewId);
    if (error) throw error;
    set({
      sellerProductReviews: get().sellerProductReviews.map((r) => (r.id === reviewId ? { ...r, sellerReply: reply } : r)),
    });
  },

  fetchMyReviews: async () => {
    const customerId = useAuthStore.getState().currentCustomerId;
    if (!customerId) {
      set({ myReviews: [] });
      return;
    }

    const [{ data: projectRows }, { data: productRows }] = await Promise.all([
      supabase
        .from("project_reviews")
        .select("id, project_id, rating, comment, seller_reply, seller_replied_at, created_at, project:projects(name, slug)")
        .eq("customer_id", customerId)
        .order("created_at", { ascending: false }),
      supabase
        .from("product_reviews")
        .select(
          "id, product_id, rating, comment, seller_reply, seller_replied_at, created_at, product:products(name, project:projects(slug))"
        )
        .eq("customer_id", customerId)
        .order("created_at", { ascending: false }),
    ]);

    const myProjectReviews: MyReview[] = ((projectRows ?? []) as unknown as MyProjectReviewRow[]).map((row) => ({
      id: row.id,
      kind: "project",
      targetId: row.project_id,
      targetName: row.project?.name ?? "",
      href: row.project ? `/shop/${row.project.slug}` : "#",
      rating: row.rating,
      comment: row.comment,
      date: row.created_at.slice(0, 10),
      sellerReply: row.seller_reply ?? undefined,
      sellerRepliedAt: row.seller_replied_at ?? undefined,
    }));

    const myProductReviews: MyReview[] = ((productRows ?? []) as unknown as MyProductReviewRow[]).map((row) => ({
      id: row.id,
      kind: "product",
      targetId: row.product_id,
      targetName: row.product?.name ?? "",
      href: row.product?.project ? `/shop/${row.product.project.slug}/product/${row.product_id}` : "#",
      rating: row.rating,
      comment: row.comment,
      date: row.created_at.slice(0, 10),
      sellerReply: row.seller_reply ?? undefined,
      sellerRepliedAt: row.seller_replied_at ?? undefined,
    }));

    set({
      myReviews: [...myProjectReviews, ...myProductReviews].sort((a, b) => b.date.localeCompare(a.date)),
    });
  },
}));
