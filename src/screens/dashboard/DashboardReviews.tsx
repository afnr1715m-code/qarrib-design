import { useEffect } from "react";
import { Star, EyeOff, Eye } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useReviewsStore, type SellerReview } from "../../store/reviewsStore";
import { arDate } from "../../lib/numerals";
import StarRating from "../../components/ui/StarRating";
import EmptyState from "../../components/ui/EmptyState";
import SectionHeader from "../../components/ui/SectionHeader";

function ReviewRow({ review, onToggleHidden }: { review: SellerReview; onToggleHidden: () => void }) {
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

  useEffect(() => {
    if (currentProjectId) fetchSellerReviews(currentProjectId);
  }, [currentProjectId, fetchSellerReviews]);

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
              <ReviewRow key={r.id} review={r} onToggleHidden={() => toggleProjectReviewHidden(r.id)} />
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
              <ReviewRow key={r.id} review={r} onToggleHidden={() => toggleProductReviewHidden(r.id)} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
