import { useState } from "react";
import { MessageSquarePlus, Star } from "lucide-react";
import type { Review } from "../../types/domain";
import ReviewCard from "./ReviewCard";
import StarRatingInput from "../ui/StarRatingInput";
import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";

export default function ReviewsSection({
  reviews,
  onSubmit,
}: {
  reviews: Review[];
  onSubmit: (input: { authorName: string; rating: number; comment: string }) => void;
}) {
  const [open, setOpen] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const canSubmit = authorName.trim() && comment.trim();

  function handleSubmit() {
    if (!canSubmit) return;
    onSubmit({ authorName: authorName.trim(), rating, comment: comment.trim() });
    setAuthorName("");
    setComment("");
    setRating(5);
    setOpen(false);
    setSubmitted(true);
    window.setTimeout(() => setSubmitted(false), 2500);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-h2 text-ink">تقييمات العملاء</h2>
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="text-body-sm flex items-center gap-1.5 font-semibold text-deep-green"
          >
            <MessageSquarePlus size={15} /> أضيفي تقييمك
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
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">اسمك</span>
            <input
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
            />
          </label>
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
          <div className="flex gap-2">
            <Button variant="outline" fullWidth onClick={() => setOpen(false)}>
              إلغاء
            </Button>
            <Button variant="primary" fullWidth disabled={!canSubmit} onClick={handleSubmit}>
              نشر التقييم
            </Button>
          </div>
        </div>
      )}

      {reviews.length === 0 ? (
        <EmptyState icon={<Star size={22} />} title="لا توجد تقييمات بعد" body="كوني أول من يشارك رأيها." />
      ) : (
        <div className="scrollbar-none flex gap-3 overflow-x-auto pb-1">
          {reviews.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </div>
      )}
    </div>
  );
}
