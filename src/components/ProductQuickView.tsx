import { useState } from "react";
import { X, Star, MessageSquareText } from "lucide-react";
import type { Product } from "../types/domain";
import Button from "./ui/Button";
import VariantPicker from "./product/VariantPicker";
import { useCartStore } from "../store/cartStore";

export default function ProductQuickView({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  const [note, setNote] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const addItem = useCartStore((s) => s.addItem);

  if (!product) return null;

  function handleConfirm() {
    addItem({ product: product!, note: note || undefined, variantSelections: selections });
    setConfirmed(true);
    window.setTimeout(() => {
      setConfirmed(false);
      setNote("");
      setSelections({});
      onClose();
    }, 1200);
  }

  return (
    <div className="absolute inset-0 z-30 flex items-end" role="dialog" aria-modal="true">
      <button
        type="button"
        aria-label="إغلاق"
        onClick={onClose}
        className="absolute inset-0 bg-ink/50 backdrop-blur-[1px]"
      />
      <div className="scrollbar-none relative z-10 max-h-[85%] w-full animate-[slide-up_0.28s_ease-out] overflow-y-auto rounded-t-[2rem] bg-white p-5 pb-7 shadow-float">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-line" />
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute end-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-warm-beige/70 text-ink"
        >
          <X size={16} />
        </button>

        <div className="flex gap-3.5">
          <img src={product.image} alt="" className="h-20 w-20 rounded-2xl object-cover" />
          <div className="flex flex-1 flex-col justify-center">
            <p className="text-h3 text-ink">{product.name}</p>
            <p className="text-caption mt-0.5 text-ink-muted">{product.businessName}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="text-body font-extrabold text-deep-green">{product.price} ر.س</span>
              <span className="flex items-center gap-0.5 text-caption text-ink-muted">
                <Star size={11} fill="#c98a6b" strokeWidth={0} />
                {product.rating}
              </span>
            </div>
          </div>
        </div>

        {product.variants?.map((group) => (
          <div key={group.label} className="mt-4">
            <VariantPicker
              group={group}
              value={selections[group.label]}
              onChange={(option) => setSelections((s) => ({ ...s, [group.label]: option }))}
            />
          </div>
        ))}

        <div className="mt-4 flex items-start gap-2 rounded-2xl bg-light-sage/40 p-3.5">
          <MessageSquareText size={18} className="mt-0.5 shrink-0 text-deep-green" strokeWidth={1.75} />
          <p className="text-body-sm text-ink">
            هذا المنتج يحتاج تخصيصًا — أضيفي تفاصيلك وسيتواصل معك البائع لتأكيد الطلب قبل التنفيذ.
          </p>
        </div>

        <label className="mt-4 block">
          <span className="text-body-sm font-semibold text-ink">ملاحظاتك للبائع (اختياري)</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="مثال: الرسالة المطلوبة على الكيكة، أو مقاس الطلب..."
            className="text-body-sm mt-2 w-full resize-none rounded-2xl border border-line bg-warm-cream/60 p-3 text-ink outline-none focus:border-primary-green"
          />
        </label>

        <Button variant="primary" size="lg" fullWidth onClick={handleConfirm} className="mt-5" disabled={confirmed}>
          {confirmed ? "تمت الإضافة للسلة ✓" : "إضافة للسلة بهذا التخصيص"}
        </Button>
      </div>
    </div>
  );
}
