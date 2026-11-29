import { Minus, Plus } from "lucide-react";

export default function QuantityStepper({
  quantity,
  onChange,
  min = 1,
  max = 20,
}: {
  quantity: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <div className="inline-flex items-center gap-3 rounded-full border border-line bg-white px-1.5 py-1.5">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, quantity - 1))}
        disabled={quantity <= min}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-warm-beige/70 text-ink disabled:opacity-40"
        aria-label="إنقاص الكمية"
      >
        <Minus size={15} strokeWidth={2.25} />
      </button>
      <span className="w-5 text-center text-body font-bold text-ink">{quantity}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, quantity + 1))}
        disabled={quantity >= max}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-deep-green text-white disabled:opacity-40"
        aria-label="زيادة الكمية"
      >
        <Plus size={15} strokeWidth={2.25} />
      </button>
    </div>
  );
}
