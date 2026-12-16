import { create } from "zustand";
import type { Product, ProductAvailability, ProductVariantGroup } from "../types/domain";
import { supabase } from "../lib/supabaseClient";

type NewProduct = Omit<Product, "id" | "viewCount" | "createdAt" | "sortOrder">;

interface ProductImageRow {
  image_url: string;
  is_primary: boolean;
  sort_order: number;
}

interface ProductRow {
  id: string;
  project_id: string;
  name: string;
  description: string;
  price: number | null;
  sale_price: number | null;
  category_id: string | null;
  variants: ProductVariantGroup[];
  availability: ProductAvailability;
  prep_time_label: string | null;
  is_hidden: boolean;
  is_featured: boolean;
  sort_order: number;
  view_count: number;
  created_at: string;
  product_images: ProductImageRow[];
}

function mapRow(row: ProductRow): Product {
  return {
    id: row.id,
    projectId: row.project_id,
    name: row.name,
    images: [...row.product_images].sort((a, b) => a.sort_order - b.sort_order).map((img) => img.image_url),
    price: row.price ?? undefined,
    salePrice: row.sale_price ?? undefined,
    description: row.description,
    category: row.category_id as Product["category"],
    variants: row.variants && row.variants.length > 0 ? row.variants : undefined,
    availability: row.availability,
    prepTimeLabel: row.prep_time_label ?? undefined,
    isHidden: row.is_hidden,
    isFeatured: row.is_featured,
    sortOrder: row.sort_order,
    viewCount: row.view_count,
    createdAt: row.created_at.slice(0, 10),
  };
}

const SELECT_COLUMNS =
  "id, project_id, name, description, price, sale_price, category_id, variants, availability, prep_time_label, is_hidden, is_featured, sort_order, view_count, created_at, product_images(image_url, is_primary, sort_order)";

// Replaces a product's image set in place rather than delete-all-then-
// reinsert: product_images has a DB trigger that blocks dropping a product
// below 1 image and a unique index allowing only one is_primary row at a
// time, so a naive wipe-and-recreate can violate both mid-flight. Images are
// reused by position where possible (update), extended with inserts if the
// new set is longer, and trimmed with deletes if shorter — always keeping
// at least one row alive and always clearing is_primary everywhere before
// re-assigning it, so the unique index is never hit by two rows at once.
async function replaceImages(productId: string, images: string[]) {
  const { data: existing, error: fetchError } = await supabase
    .from("product_images")
    .select("id, sort_order")
    .eq("product_id", productId)
    .order("sort_order", { ascending: true });
  if (fetchError) throw fetchError;

  const existingRows = existing ?? [];

  if (existingRows.length > 0) {
    const { error } = await supabase.from("product_images").update({ is_primary: false }).eq("product_id", productId);
    if (error) throw error;
  }

  const overlap = Math.min(existingRows.length, images.length);
  for (let i = 0; i < overlap; i++) {
    const { error } = await supabase
      .from("product_images")
      .update({ image_url: images[i], sort_order: i, is_primary: i === 0 })
      .eq("id", existingRows[i].id);
    if (error) throw error;
  }

  if (images.length > existingRows.length) {
    const newRows = images.slice(existingRows.length).map((url, idx) => ({
      product_id: productId,
      image_url: url,
      sort_order: existingRows.length + idx,
      is_primary: existingRows.length === 0 && idx === 0,
    }));
    const { error } = await supabase.from("product_images").insert(newRows);
    if (error) throw error;
  }

  if (existingRows.length > images.length) {
    const excessIds = existingRows.slice(images.length).map((row) => row.id);
    for (const id of excessIds) {
      const { error } = await supabase.from("product_images").delete().eq("id", id);
      if (error) throw error;
    }
  }
}

interface ProductsState {
  products: Product[];
  loading: boolean;
  /** true once the first fetch has succeeded — screens show skeletons until
   * then instead of an empty state, and keep showing data during refetches. */
  hasLoaded: boolean;
  /** Set when the latest fetch failed — screens show a retry button instead
   * of treating a network error as "no results". */
  error: boolean;
  fetchProducts: () => Promise<void>;
  addProduct: (input: NewProduct) => Promise<string>;
  updateProduct: (id: string, patch: Partial<Product>) => Promise<void>;
  removeProduct: (id: string) => Promise<void>;
  toggleHidden: (id: string) => Promise<void>;
  incrementViewCount: (id: string) => Promise<void>;
}

let productsRequestSeq = 0;

export const useProductsStore = create<ProductsState>()((set, get) => ({
  products: [],
  loading: true,
  hasLoaded: false,
  error: false,

  fetchProducts: async () => {
    // Only the most recent request may write to the store: a slow, older
    // response (e.g. the anonymous fetch at startup) must never overwrite the
    // newer one fetched after sign-in.
    const requestId = ++productsRequestSeq;
    set({ loading: true });
    const { data, error } = await supabase
      .from("products")
      .select(SELECT_COLUMNS)
      .order("sort_order", { ascending: true });
    if (requestId !== productsRequestSeq) return;
    if (!error && data) set({ products: (data as unknown as ProductRow[]).map(mapRow), hasLoaded: true, error: false, loading: false });
    else set({ error: true, loading: false });
  },

  addProduct: async (input) => {
    const siblingCount = get().products.filter((p) => p.projectId === input.projectId).length;
    const { data, error } = await supabase
      .from("products")
      .insert({
        project_id: input.projectId,
        name: input.name,
        description: input.description,
        price: input.price ?? null,
        sale_price: input.salePrice ?? null,
        category_id: input.category,
        variants: input.variants ?? [],
        availability: input.availability,
        prep_time_label: input.prepTimeLabel ?? null,
        is_hidden: input.isHidden ?? false,
        sort_order: siblingCount,
      })
      .select("id")
      .single();
    if (error || !data) throw error ?? new Error("insert_failed");

    if (input.images.length > 0) {
      const newRows = input.images.map((url, idx) => ({
        product_id: data.id,
        image_url: url,
        sort_order: idx,
        is_primary: idx === 0,
      }));
      const { error: imagesError } = await supabase.from("product_images").insert(newRows);
      if (imagesError) throw imagesError;
    }

    await get().fetchProducts();
    return data.id;
  },

  updateProduct: async (id, patch) => {
    if (patch.images !== undefined) await replaceImages(id, patch.images);

    const row: Record<string, unknown> = {};
    if (patch.name !== undefined) row.name = patch.name;
    if (patch.description !== undefined) row.description = patch.description;
    if (patch.price !== undefined) row.price = patch.price ?? null;
    if (patch.salePrice !== undefined) row.sale_price = patch.salePrice ?? null;
    if (patch.category !== undefined) row.category_id = patch.category;
    if (patch.variants !== undefined) row.variants = patch.variants;
    if (patch.availability !== undefined) row.availability = patch.availability;
    if (patch.prepTimeLabel !== undefined) row.prep_time_label = patch.prepTimeLabel;
    if (patch.isHidden !== undefined) row.is_hidden = patch.isHidden;
    if (patch.isFeatured !== undefined) row.is_featured = patch.isFeatured;
    if (patch.sortOrder !== undefined) row.sort_order = patch.sortOrder;

    if (Object.keys(row).length > 0) {
      const { error } = await supabase.from("products").update(row).eq("id", id);
      if (error) throw error;
    }

    await get().fetchProducts();
  },

  removeProduct: async (id) => {
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) throw error;
    await get().fetchProducts();
  },

  toggleHidden: async (id) => {
    const current = get().products.find((p) => p.id === id);
    if (!current) return;
    const { error } = await supabase.from("products").update({ is_hidden: !current.isHidden }).eq("id", id);
    if (error) throw error;
    await get().fetchProducts();
  },

  incrementViewCount: async (id) => {
    const { error } = await supabase.rpc("increment_product_view", { p_product_id: id });
    // Local bump instead of refetching every product on each product view.
    if (!error) {
      set({ products: get().products.map((p) => (p.id === id ? { ...p, viewCount: p.viewCount + 1 } : p)) });
    }
  },
}));
