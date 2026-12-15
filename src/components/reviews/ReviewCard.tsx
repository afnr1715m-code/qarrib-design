import type { Review } from "../../types/domain";
import { arDate } from "../../lib/numerals";
import StarRating from "../ui/StarRating";

export default function ReviewCard({ review }: { review: Review }) {
  return (
    <div className="w-72 shrink-0 rounded-2xl border border-line bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-body-sm font-semibold text-ink">{review.authorName}</p>
        <StarRating value={review.rating} />
      </div>
      <p className="text-body-sm mt-2 text-ink-muted">{review.comment}</p>
      <p className="text-caption mt-2 text-ink-muted/70">{arDate(review.date)}</p>
      {review.sellerReply && (
        <div className="mt-3 rounded-xl bg-warm-beige/60 p-2.5">
          <p className="text-caption font-semibold text-deep-green">رد صاحب المشروع</p>
          <p className="text-caption mt-1 text-ink-muted">{review.sellerReply}</p>
        </div>
      )}
    </div>
  );
}
