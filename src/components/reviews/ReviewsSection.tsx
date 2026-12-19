import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { MessageSquarePlus, Star } from "lucide-react";
import type { Review } from "../../types/domain";
import { useAuthStore } from "../../store/authStore";
import ReviewCard from "./ReviewCard";
import StarRatingInput from "../ui/StarRatingInput";
import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";
import ErrorState from "../ui/ErrorState";
import { ReviewCardSkeleton } from "../ui/Skeleton";
import type { ReviewsLoadStatus } from "../../store/reviewsStore";

export default function ReviewsSection({
  reviews,
  status,
  onRetry,
  onSubmit,
  onEdit,
}: {
  reviews: Review[];
  /** undefined = not requested yet → treated as loading. */
  status?: ReviewsLoadStatus;
  onRetry: () => void;
  onSubmit: (input: { rating: number; comment: string }) => Promise<void>;
  onEdit: (reviewId: string, input: { rating: number; comment: string }) => Promise<void>;
}) {
  const navigate = useNavigate();
  const role = useAuthStore((s) => s.role);
  const currentCustomerId = useAuthStore((s) => s.currentCustomerId);
  const displayName = useAuthStore((s) => s.profile?.displayName);

  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Arriving from "تعليقاتي" with #review-<id>: once the reviews have loaded,
  // scroll that review into view (vertically and inside the horizontal row)
  // and ring it for a few seconds. A review the seller hid isn't listed, so
  // the page then just scrolls to the reviews section.
  const { hash } = useLocation();
  const [highlightId, setHighlightId] = useState<string | null>(null);
  useEffect(() => {
    if (!hash.startsWith("#review-") || status !== "success") return;
    const id = decodeURIComponent(hash.slice("#review-".length));
    const target = document.getElementById(`review-${id}`) ?? document.getElementById("reviews");
    if (!target) return;
    const frame = requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" }));
    const on = window.setTimeout(() => setHighlightId(id), 0);
    const off = window.setTimeout(() => setHighlightId(null), 3500);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(on);
      window.clearTimeout(off);
    };
  }, [hash, status]);

  const canSubmit = comment.trim() && !submitting;

  function handleOpenForm() {
    if (role !== "customer" || !currentCustomerId) {
      navigate("/login");
      return;
    }
    setOpen(true);
  }

  async function handleSubmit() {
    if (!canSubmit) return;
    setSubmitting(true);
    setError("");
    try {
      await onSubmit({ rating, comment: comment.trim() });
      setComment("");
      setRating(5);
      setOpen(false);
      setSubmitted(true);
      window.setTimeout(() => setSubmitted(false), 2500);
    } catch (err) {
      const code = typeof err === "object" && err !== null && "code" in err ? (err as { code?: string }).code : undefined;
      setError(code === "23505" ? "سبق أن قيّمت هذا — يمكن تقييم كل مشروع أو منتج مرة واحدة فقط." : "حدث خطأ أثناء نشر تقييمك، حاول مرة أخرى.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div id="reviews" className="flex scroll-mt-28 flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-h2 text-ink">تقييمات العملاء</h2>
        {!open && (
          <button
            type="button"
            onClick={handleOpenForm}
            className="text-body-sm flex items-center gap-1.5 font-semibold text-deep-green"
          >
            <MessageSquarePlus size={15} /> أضف تقييمك
          </button>
        )}
      </div>

      {submitted && (
        <p className="text-caption rounded-xl bg-light-sage/40 px-3 py-2 font-semibold text-deep-green">
          تم نشر تقييمك، شكرًا لمشاركتك رأيك!
        </p>
      )}

      {open && (
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4">
          <p className="text-caption text-ink-muted">
            سيُنشر تقييمك باسم: <span className="font-semibold text-ink">{displayName || "عميل قَرِّب"}</span>
          </p>
          <div>
            <span className="text-body-sm font-semibold text-ink">تقييمك</span>
            <div className="mt-1.5">
              <StarRatingInput value={rating} onChange={setRating} size={22} />
            </div>
          </div>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">تعليقك</span>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              className="text-body-sm mt-1.5 w-full resize-none rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
            />
          </label>
          {error && <p className="text-caption font-semibold text-terracotta">{error}</p>}
          <div className="flex gap-2">
            <Button variant="outline" fullWidth onClick={() => setOpen(false)}>
              إلغاء
            </Button>
            <Button variant="primary" fullWidth disabled={!canSubmit} onClick={handleSubmit}>
              {submitting ? "جارٍ النشر..." : "نشر التقييم"}
            </Button>
          </div>
        </div>
      )}

      {status === "error" && reviews.length === 0 ? (
        <ErrorState onRetry={onRetry} title="تعذّر تحميل التقييمات" />
      ) : status !== "success" && reviews.length === 0 ? (
        <div className="scrollbar-none flex gap-3 overflow-x-auto pb-1" aria-busy="true" aria-label="جارٍ تحميل التقييمات">
          <ReviewCardSkeleton />
          <ReviewCardSkeleton />
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState icon={<Star size={22} />} title="لا توجد تقييمات بعد" body="كن أول من يشارك رأيه." />
      ) : (
        <div className="scrollbar-none flex gap-3 overflow-x-auto pb-1">
          {reviews.map((r) => (
            <ReviewCard
              key={r.id}
              review={r}
              isMine={r.customerId === currentCustomerId}
              highlighted={r.id === highlightId}
              onEdit={(input) => onEdit(r.id, input)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
