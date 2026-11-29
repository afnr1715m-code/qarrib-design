import { Star } from "lucide-react";

export default function StarRatingInput({
  value,
  onChange,
  size = 24,
}: {
  value: number;
  onChange: (value: number) => void;
  size?: number;
}) {
  return (
    <div className="flex items-center gap-1.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-label={`${n} نجوم`}
          className="transition-transform active:scale-90"
        >
          <Star
            size={size}
            fill={n <= value ? "#c98a6b" : "none"}
            strokeWidth={1.5}
            className={n <= value ? "text-terracotta" : "text-line"}
          />
        </button>
      ))}
    </div>
  );
}
