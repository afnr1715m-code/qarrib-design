import { Star } from "lucide-react";
import type { Review } from "../../types/domain";

export default function ReviewCard({ review }: { review: Review }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <div className="flex items-center justify-between">
        <span className="text-body-sm font-semibold text-ink">{review.author}</span>
        <span className="flex items-center gap-1 text-caption text-ink-muted">
          <Star size={12} fill="#c98a6b" strokeWidth={0} />
          {review.rating}
        </span>
      </div>
      <p className="text-body-sm mt-2 text-ink">{review.comment}</p>
      <p className="text-caption mt-2 text-ink-muted/70">{review.date}</p>
    </div>
  );
}
