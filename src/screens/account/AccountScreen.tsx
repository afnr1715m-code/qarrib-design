import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Heart, LogOut, Store, MessageCircle, Star, ChevronDown, Settings } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useCustomersStore } from "../../store/customersStore";
import { useProjectsStore } from "../../store/projectsStore";
import { useProductsStore } from "../../store/productsStore";
import { useReviewsStore, type MyReview } from "../../store/reviewsStore";
import { useReviewSeenStore } from "../../store/reviewSeenStore";
import { arDate, arNum } from "../../lib/numerals";
import PillTabs from "../../components/ui/PillTabs";
import ProjectCard from "../../components/cards/ProjectCard";
import ProductCard from "../../components/cards/ProductCard";
import EmptyState from "../../components/ui/EmptyState";
import SectionHeader from "../../components/ui/SectionHeader";
import StarRating from "../../components/ui/StarRating";
import StarRatingInput from "../../components/ui/StarRatingInput";
import useSeo from "../../hooks/useSeo";

const REVIEWS_PAGE_SIZE = 5;

function MyReviewRow({
  review,
  isUnseenReply,
  onEdit,
}: {
  review: MyReview;
  isUnseenReply: boolean;
  onEdit: (input: { rating: number; comment: string }) => Promise<void>;
}) {
  // Collapsed by default to keep a long list short; a review with a new,
  // unread reply opens already expanded so the reply is seen right away.
  const [expanded, setExpanded] = useState(isUnseenReply);
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(review.rating);
  const [comment, setComment] = useState(review.comment);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    if (!comment.trim()) return;
    setSaving(true);
    setError("");
    try {
      await onEdit({ rating, comment: comment.trim() });
      setEditing(false);
    } catch {
      setError("تعذّر حفظ التعديل، حاول مرة أخرى.");
    } finally {
      setSaving(false);
    }
  }

  const reviewLink = review.href !== "#" ? `${review.href}#review-${review.id}` : null;
  const displayName = review.targetName || (review.kind === "project" ? "متجر غير متاح حاليًا" : "منتج غير متاح حاليًا");

  if (!expanded) {
    const summary = (
      <>
        <span className="flex w-full items-center gap-2">
          <span className="text-body-sm truncate font-semibold text-ink">{displayName}</span>
          <span className="ms-auto shrink-0">
            <StarRating value={review.rating} size={12} />
          </span>
        </span>
        <span className="text-body-sm line-clamp-1 text-ink-muted">{review.comment}</span>
        <span className="text-caption flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-muted/80">
          {arDate(review.date)}
          {review.sellerReply && (
            <span className="flex items-center gap-1 text-deep-green">
              · <MessageCircle size={11} /> فيه رد
            </span>
          )}
          {isUnseenReply && <span className="rounded-full bg-terracotta px-2 py-0.5 font-bold text-white">رد جديد</span>}
        </span>
      </>
    );
    return (
      <div className="flex w-full items-start gap-1 rounded-2xl border border-line bg-white py-3 ps-4 pe-2 transition-colors hover:border-primary-green">
        {reviewLink ? (
          <Link to={reviewLink} className="flex min-w-0 flex-1 flex-col gap-1 text-start" aria-label={`عرض تعليقك في ${displayName}`}>
            {summary}
          </Link>
        ) : (
          <div className="flex min-w-0 flex-1 flex-col gap-1">{summary}</div>
        )}
        <button
          type="button"
          onClick={() => setExpanded(true)}
          aria-expanded={false}
          aria-label="فتح التعليق للتعديل"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-warm-cream"
        >
          <ChevronDown size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {reviewLink ? (
          <Link to={reviewLink} className="text-body-sm font-semibold text-ink hover:text-deep-green">
            {displayName}
          </Link>
        ) : (
          <span className="text-body-sm font-semibold text-ink-muted">{displayName}</span>
        )}
        <span className="flex items-center gap-1.5">
          {!editing && <StarRating value={review.rating} />}
          {!editing && (
            <button type="button" onClick={() => setExpanded(false)} aria-label="طي التعليق" aria-expanded={true} className="text-ink-muted">
              <ChevronDown size={16} className="rotate-180" />
            </button>
          )}
        </span>
      </div>

      {editing ? (
        <div className="flex flex-col gap-2">
          <StarRatingInput value={rating} onChange={setRating} size={18} />
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            className="text-body-sm resize-none rounded-xl border border-line px-3 py-2 outline-none focus:border-primary-green"
          />
          {error && <p className="text-caption font-semibold text-terracotta">{error}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setRating(review.rating);
                setComment(review.comment);
                setError("");
              }}
              className="text-caption font-semibold text-ink-muted"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !comment.trim()}
              className="text-caption rounded-full bg-deep-green px-3 py-1.5 font-semibold text-white disabled:opacity-50"
            >
              {saving ? "جارٍ الحفظ..." : "حفظ التعديل"}
            </button>
          </div>
        </div>
      ) : (
        <>
          <p className="text-body-sm text-ink-muted">{review.comment}</p>
          <div className="flex items-center justify-between">
            <p className="text-caption text-ink-muted/70">{arDate(review.date)}</p>
            <span className="flex items-center gap-3">
              {reviewLink && (
                <Link to={reviewLink} className="text-caption font-semibold text-ink-muted hover:text-deep-green">
                  عرض في {review.kind === "project" ? "المتجر" : "صفحة المنتج"}
                </Link>
              )}
              <button type="button" onClick={() => setEditing(true)} className="text-caption font-semibold text-deep-green">
                تعديل
              </button>
            </span>
          </div>
        </>
      )}

      {review.sellerReply && !editing && (
        <div className="rounded-xl bg-warm-beige/60 p-2.5">
          <div className="flex items-center gap-2">
            <p className="text-caption font-semibold text-deep-green">رد صاحب المشروع</p>
            {isUnseenReply && (
              <span className="text-caption rounded-full bg-terracotta px-2 py-0.5 font-bold text-white">رد جديد</span>
            )}
          </div>
          <p className="text-caption mt-1 text-ink-muted">{review.sellerReply}</p>
        </div>
      )}
    </div>
  );
}

export default function AccountScreen() {
  useSeo({ title: "حسابي", noindex: true });
  const navigate = useNavigate();
  const role = useAuthStore((s) => s.role);
  const currentCustomerId = useAuthStore((s) => s.currentCustomerId);
  const displayName = useAuthStore((s) => s.profile?.displayName);
  const logout = useAuthStore((s) => s.logout);
  const favoriteProjectIds = useCustomersStore((s) => s.favoriteProjectIds);
  const favoriteProductIds = useCustomersStore((s) => s.favoriteProductIds);
  const customerContactHistory = useCustomersStore((s) => s.contactHistory);
  const projects = useProjectsStore((s) => s.projects);
  const products = useProductsStore((s) => s.products);
  const myReviews = useReviewsStore((s) => s.myReviews);
  const editProjectReview = useReviewsStore((s) => s.editProjectReview);
  const editProductReview = useReviewsStore((s) => s.editProductReview);
  const fetchMyReviews = useReviewsStore((s) => s.fetchMyReviews);
  const seenReplies = useReviewSeenStore((s) => s.seen);
  const markSeen = useReviewSeenStore((s) => s.markSeen);

  // Snapshot which replies were unseen right as this page opened, so the
  // "new reply" badge is still visible for this visit — markSeen() below
  // updates the store immediately (clearing the header dot for next time),
  // which would otherwise make the badge vanish before she can read it.
  const [unseenAtOpen] = useState(() => {
    const ids = new Set<string>();
    for (const review of myReviews) {
      if (review.sellerRepliedAt && seenReplies[review.id] !== review.sellerRepliedAt) ids.add(review.id);
    }
    return ids;
  });

  useEffect(() => {
    for (const review of myReviews) {
      if (review.sellerRepliedAt && seenReplies[review.id] !== review.sellerRepliedAt) {
        markSeen(review.id, review.sellerRepliedAt);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myReviews]);

  // "تعليقاتي": filter tabs, unread replies first, 5 at a time.
  const [reviewFilter, setReviewFilter] = useState<"all" | "new-reply" | "project" | "product">("all");
  const [visibleReviews, setVisibleReviews] = useState(REVIEWS_PAGE_SIZE);
  const newReplyCount = useMemo(() => myReviews.filter((r) => unseenAtOpen.has(r.id)).length, [myReviews, unseenAtOpen]);
  const projectReviewCount = useMemo(() => myReviews.filter((r) => r.kind === "project").length, [myReviews]);
  // The shop/product name sometimes comes back empty from the reviews query
  // (the embedded project isn't returned), which left the card without a
  // title. Fill it from the already-loaded catalog by id instead.
  const namedReviews = useMemo(
    () =>
      myReviews.map((r) => {
        if (r.targetName && r.href !== "#") return r;
        if (r.kind === "project") {
          const project = projects.find((p) => p.id === r.targetId);
          return project ? { ...r, targetName: r.targetName || project.name, href: `/shop/${project.slug}` } : r;
        }
        const product = products.find((p) => p.id === r.targetId);
        const project = product ? projects.find((p) => p.id === product.projectId) : undefined;
        return product
          ? { ...r, targetName: r.targetName || product.name, href: project ? `/shop/${project.slug}/product/${product.id}` : r.href }
          : r;
      }),
    [myReviews, projects, products]
  );

  const filteredReviews = useMemo(() => {
    const list = namedReviews.filter((r) =>
      reviewFilter === "all"
        ? true
        : reviewFilter === "new-reply"
          ? unseenAtOpen.has(r.id)
          : r.kind === reviewFilter
    );
    // Stable sort: unread replies first, otherwise keep the newest-first order.
    return [...list].sort((a, b) => Number(unseenAtOpen.has(b.id)) - Number(unseenAtOpen.has(a.id)));
  }, [namedReviews, reviewFilter, unseenAtOpen]);

  const favoriteProjects = useMemo(
    () => projects.filter((p) => favoriteProjectIds.includes(p.id) && p.status === "accepted"),
    [favoriteProjectIds, projects]
  );
  const favoriteProducts = useMemo(
    () => products.filter((p) => favoriteProductIds.includes(p.id) && !p.isHidden),
    [favoriteProductIds, products]
  );

  const contactHistory = useMemo(() => {
    return customerContactHistory
      .map((entry) => {
        if (entry.type === "project") {
          const project = projects.find((p) => p.id === entry.id);
          if (!project) return null;
          return { ...entry, title: project.name, image: project.coverImage, href: `/shop/${project.slug}`, kind: "متجر" };
        }
        const product = products.find((p) => p.id === entry.id);
        const project = product ? projects.find((p) => p.id === product.projectId) : undefined;
        if (!product || !project) return null;
        return {
          ...entry,
          title: product.name,
          image: product.images[0],
          href: `/shop/${project.slug}/product/${product.id}`,
          kind: "منتج",
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [customerContactHistory, projects, products]);

  if (role !== "customer" || !currentCustomerId) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 md:px-8">
        <EmptyState
          icon={<Heart size={26} />}
          title="سجّل دخولك كعميل"
          body="أنشئ حسابًا مجانيًا لحفظ المشاريع والمنتجات المفضّلة لديك."
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-h1 text-ink">{displayName ? `أهلًا، ${displayName}` : "أهلًا بك"} 👋</h1>
          <p className="text-body-sm text-ink-muted">هذا حسابك ومفضّلتك على قَرِّب.</p>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/account/settings" className="text-body-sm flex items-center gap-1.5 font-semibold text-deep-green">
            <Settings size={15} /> إعدادات الحساب
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="text-body-sm flex items-center gap-1.5 font-semibold text-terracotta"
          >
            <LogOut size={15} /> تسجيل الخروج
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-10">
        <section>
          <SectionHeader title="المشاريع المفضّلة" />
          {favoriteProjects.length === 0 ? (
            <div className="mt-4">
              <EmptyState icon={<Store size={24} />} title="ما عندك مشاريع مفضّلة بعد" body="اضغط على القلب في أي متجر لحفظه هنا." />
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-3 gap-3 md:gap-4">
              {favoriteProjects.map((p) => (
                <ProjectCard key={p.id} project={p} className="w-full" compactOnMobile compactClassName="w-full" />
              ))}
            </div>
          )}
        </section>

        <section>
          <SectionHeader title="سجل تواصلي" />
          {contactHistory.length === 0 ? (
            <div className="mt-2">
              <EmptyState icon={<MessageCircle size={24} />} title="ما تواصلت مع أحد بعد" body="لما تضغط «تواصل عبر واتساب» في أي متجر أو منتج، يظهر هنا." />
            </div>
          ) : (
            <div className="mt-2 flex flex-col gap-2">
              {contactHistory.map((entry) => (
                <Link
                  key={`${entry.type}-${entry.id}`}
                  to={entry.href}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3 transition-colors hover:bg-warm-cream"
                >
                  <img src={entry.image} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="text-body-sm truncate font-semibold text-ink">{entry.title}</p>
                    <p className="text-caption text-ink-muted">
                      {entry.kind} · {arDate(entry.contactedAt)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section>
          <SectionHeader title="المنتجات المفضّلة" />
          {favoriteProducts.length === 0 ? (
            <div className="mt-4">
              <EmptyState icon={<Heart size={24} />} title="ما عندك منتجات مفضّلة بعد" body="اضغط على القلب في أي منتج لحفظه هنا." />
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-3 gap-3 md:grid-cols-4 md:gap-4">
              {favoriteProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>

        <section>
          <SectionHeader title="تعليقاتي" />
          {myReviews.length === 0 ? (
            <div className="mt-4">
              <EmptyState icon={<Star size={24} />} title="لم تكتب أي تقييم بعد" body="يمكنك تقييم أي مشروع أو منتج تواصلت معه." />
            </div>
          ) : (
            <>
            <div className="mt-4">
              <PillTabs
                options={[
                  { value: "all", label: `الكل (${arNum(myReviews.length)})` },
                  ...(newReplyCount > 0 ? [{ value: "new-reply" as const, label: `ردود جديدة (${arNum(newReplyCount)})` }] : []),
                  { value: "project", label: `متاجر (${arNum(projectReviewCount)})` },
                  { value: "product", label: `منتجات (${arNum(myReviews.length - projectReviewCount)})` },
                ]}
                value={reviewFilter}
                onChange={(v) => {
                  setReviewFilter(v);
                  setVisibleReviews(REVIEWS_PAGE_SIZE);
                }}
              />
            </div>
            {filteredReviews.length === 0 ? (
              <p className="text-body-sm mt-4 text-ink-muted">لا توجد تعليقات في هذا القسم.</p>
            ) : (
            <div className="mt-3 grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
              {filteredReviews.slice(0, visibleReviews).map((review) => (
                <MyReviewRow
                  key={review.id}
                  review={review}
                  isUnseenReply={unseenAtOpen.has(review.id)}
                  onEdit={async (input) => {
                    if (review.kind === "project") {
                      await editProjectReview(review.targetId, review.id, input);
                    } else {
                      await editProductReview(review.targetId, review.id, input);
                    }
                    await fetchMyReviews();
                  }}
                />
              ))}
            </div>
            )}
            {filteredReviews.length > visibleReviews && (
              <button
                type="button"
                onClick={() => setVisibleReviews((n) => n + REVIEWS_PAGE_SIZE)}
                className="text-body-sm mx-auto mt-4 flex items-center gap-1 rounded-full border border-line bg-white px-5 py-2 font-semibold text-deep-green transition-colors hover:border-deep-green"
              >
                عرض المزيد ({arNum(filteredReviews.length - visibleReviews)})
                <ChevronDown size={15} />
              </button>
            )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
