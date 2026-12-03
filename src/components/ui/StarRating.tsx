import { Star } from "lucide-react";

/** Read-only star rating display, e.g. for cards and headers. */
export default function StarRating({ value, size = 13 }: { value: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          fill={n <= Math.round(value) ? "#c98a6b" : "none"}
          strokeWidth={1.5}
          className={n <= Math.round(value) ? "text-terracotta" : "text-line"}
        />
      ))}
    </div>
  );
}
