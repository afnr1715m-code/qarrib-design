import { useEffect, useState } from "react";
import { Star, EyeOff, Eye, MessageCircle } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useReviewsStore, type SellerReview } from "../../store/reviewsStore";
import { arDate } from "../../lib/numerals";
import StarRating from "../../components/ui/StarRating";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import Skeleton from "../../components/ui/Skeleton";
import SectionHeader from "../../components/ui/SectionHeader";

function ReviewRow({
  review,
  onToggleHidden,
  onReply,
}: {
  review: SellerReview;
  onToggleHidden: () => void;
  onReply: (reply: string) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(review.sellerReply ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    const trimmed = draft.trim();
    if (!trimmed) return;
    setSaving(true);
    setError("");
    try {
      await onReply(trimmed);
      setEditing(false);
    } catch {
      setError("تعذّر حفظ الرد، حاول مرة أخرى.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <p className="text-body-sm font-semibold text-ink">{review.authorName}</p>
          {review.productName && <span className="text-caption text-ink-muted">· {review.productName}</span>}
        </div>
        <StarRating value={review.rating} />
      </div>
      <p className={`text-body-sm ${review.isHidden ? "text-ink-muted/60 line-through" : "text-ink-muted"}`}>
        {review.comment}
      </p>
      <div className="flex items-center justify-between">
        <span className="text-caption text-ink-muted">{arDate(review.date)}</span>
        <button
          type="button"
          onClick={onToggleHidden}
          className="text-caption flex items-center gap-1 font-semibold text-deep-green"
        >
          {review.isHidden ? (
            <>
              <Eye size={13} /> إظهار
            </>
          ) : (
            <>
              <EyeOff size={13} /> إخفاء
            </>
          )}
        </button>
      </div>
      {review.isHidden && (
        <p className="text-caption font-semibold text-terracotta">
          مخفي عن الزوار — لكن ما زال محسوبًا في معدّل تقييمك العام.
        </p>
      )}

      {review.sellerReply && !editing ? (
        <div className="rounded-xl bg-warm-beige/60 p-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-caption font-semibold text-deep-green">ردّك</p>
            <button
              type="button"
              onClick={() => {
                setDraft(review.sellerReply ?? "");
                setEditing(true);
              }}
              className="text-caption font-semibold text-deep-green underline"
            >
              تعديل
            </button>
          </div>
          <p className="text-caption mt-1 text-ink-muted">{review.sellerReply}</p>
        </div>
      ) : editing ? (
        <div className="flex flex-col gap-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={2}
            placeholder="اكتب ردك على هذا التقييم..."
            className="text-body-sm rounded-xl border border-line p-2.5 text-ink outline-none focus:border-deep-green"
          />
          {error && <p className="text-caption text-terracotta">{error}</p>}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !draft.trim()}
              className="text-caption rounded-full bg-deep-green px-3 py-1.5 font-semibold text-white disabled:opacity-50"
            >
              {saving ? "جارٍ الحفظ..." : "حفظ الرد"}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setError("");
              }}
              className="text-caption font-semibold text-ink-muted"
            >
              إلغاء
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="text-caption flex items-center gap-1 self-start font-semibold text-deep-green"
        >
          <MessageCircle size={13} /> إضافة رد
        </button>
      )}
    </div>
  );
}

export default function DashboardReviews() {
  const currentProjectId = useAuthStore((s) => s.currentProjectId);
  const sellerProjectReviews = useReviewsStore((s) => s.sellerProjectReviews);
  const sellerProductReviews = useReviewsStore((s) => s.sellerProductReviews);
  const fetchSellerReviews = useReviewsStore((s) => s.fetchSellerReviews);
  const toggleProjectReviewHidden = useReviewsStore((s) => s.toggleProjectReviewHidden);
  const toggleProductReviewHidden = useReviewsStore((s) => s.toggleProductReviewHidden);
  const replyToProjectReview = useReviewsStore((s) => s.replyToProjectReview);
  const replyToProductReview = useReviewsStore((s) => s.replyToProductReview);

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  useEffect(() => {
    if (!currentProjectId) return;
    let cancelled = false;
    fetchSellerReviews(currentProjectId).then(
      () => !cancelled && setStatus("success"),
      () => !cancelled && setStatus("error")
    );
    return () => {
      cancelled = true;
    };
  }, [currentProjectId, fetchSellerReviews]);
  function load() {
    if (!currentProjectId) return;
    setStatus("loading");
    fetchSellerReviews(currentProjectId).then(
      () => setStatus("success"),
      () => setStatus("error")
    );
  }

  if (status === "error") {
    return (
      <div className="flex flex-col gap-8">
        <h1 className="text-h1 text-ink">التقييمات</h1>
        <ErrorState onRetry={load} title="تعذّر تحميل التقييمات" />
      </div>
    );
  }
  if (status === "loading") {
    return (
      <div className="flex flex-col gap-8" aria-busy="true">
        <h1 className="text-h1 text-ink">التقييمات</h1>
        <div className="flex flex-col gap-2.5">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-h1 text-ink">التقييمات</h1>

      <section>
        <SectionHeader title="تقييمات متجرك" />
        {sellerProjectReviews.length === 0 ? (
          <div className="mt-3">
            <EmptyState icon={<Star size={22} />} title="لا توجد تقييمات بعد" />
          </div>
        ) : (
          <div className="mt-3 flex flex-col gap-2.5">
            {sellerProjectReviews.map((r) => (
              <ReviewRow
                key={r.id}
                review={r}
                onToggleHidden={() => toggleProjectReviewHidden(r.id)}
                onReply={(reply) => replyToProjectReview(r.id, reply)}
              />
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionHeader title="تقييمات منتجاتك" />
        {sellerProductReviews.length === 0 ? (
          <div className="mt-3">
            <EmptyState icon={<Star size={22} />} title="لا توجد تقييمات بعد" />
          </div>
        ) : (
          <div className="mt-3 flex flex-col gap-2.5">
            {sellerProductReviews.map((r) => (
              <ReviewRow
                key={r.id}
                review={r}
                onToggleHidden={() => toggleProductReviewHidden(r.id)}
                onReply={(reply) => replyToProductReview(r.id, reply)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
