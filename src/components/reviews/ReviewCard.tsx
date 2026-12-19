import { useState } from "react";
import { Pencil } from "lucide-react";
import type { Review } from "../../types/domain";
import { arDate } from "../../lib/numerals";
import StarRating from "../ui/StarRating";
import StarRatingInput from "../ui/StarRatingInput";

export default function ReviewCard({
  review,
  isMine = false,
  highlighted = false,
  onEdit,
}: {
  review: Review;
  isMine?: boolean;
  /** Briefly ringed when the visitor arrives from "تعليقاتي" via #review-<id>. */
  highlighted?: boolean;
  onEdit?: (input: { rating: number; comment: string }) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(review.rating);
  const [comment, setComment] = useState(review.comment);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    if (!comment.trim() || !onEdit) return;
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

  return (
    <div
      id={`review-${review.id}`}
      className={`w-72 shrink-0 scroll-mt-28 rounded-2xl border bg-white p-4 transition-shadow duration-500 ${
        highlighted ? "border-deep-green ring-2 ring-deep-green/40" : "border-line"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-body-sm font-semibold text-ink">{review.authorName}</p>
        {!editing && <StarRating value={review.rating} />}
      </div>

      {editing ? (
        <div className="mt-2 flex flex-col gap-2">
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
          <p className="text-body-sm mt-2 text-ink-muted">{review.comment}</p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <p className="text-caption text-ink-muted/70">{arDate(review.date)}</p>
            {isMine && onEdit && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="text-caption flex items-center gap-1 font-semibold text-deep-green"
              >
                <Pencil size={12} /> تعديل
              </button>
            )}
          </div>
        </>
      )}

      {review.sellerReply && !editing && (
        <div className="mt-3 rounded-xl bg-warm-beige/60 p-2.5">
          <p className="text-caption font-semibold text-deep-green">رد صاحب المشروع</p>
          <p className="text-caption mt-1 text-ink-muted">{review.sellerReply}</p>
        </div>
      )}
    </div>
  );
}
