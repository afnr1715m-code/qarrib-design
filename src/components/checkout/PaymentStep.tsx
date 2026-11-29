import { Check, CreditCard, Smartphone, Wallet, Banknote } from "lucide-react";
import { usePaymentMethodsStore } from "../../store/paymentMethodsStore";
import type { PaymentMethodType } from "../../types/domain";
import Button from "../ui/Button";

const ICON: Record<PaymentMethodType, typeof CreditCard> = {
  mada: CreditCard,
  "apple-pay": Smartphone,
  card: Wallet,
  cod: Banknote,
};

export default function PaymentStep({
  selectedId,
  onSelect,
  onNext,
}: {
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNext: () => void;
}) {
  const methods = usePaymentMethodsStore((s) => s.methods);

  return (
    <div className="flex flex-col gap-4 px-5 py-4">
      <h2 className="text-h2 text-ink">طريقة الدفع</h2>
      <div className="flex flex-col gap-2.5">
        {methods.map((m) => {
          const Icon = ICON[m.type];
          const active = m.id === selectedId;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelect(m.id)}
              className={`flex items-center gap-3 rounded-2xl border p-4 text-start transition-colors ${
                active ? "border-deep-green bg-light-sage/30" : "border-line bg-white"
              }`}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-warm-beige text-deep-green">
                <Icon size={15} />
              </span>
              <span className="flex-1 text-body-sm font-semibold text-ink">{m.label}</span>
              {active && <Check size={18} className="text-deep-green" />}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onSelect(methods.find((m) => m.type === "apple-pay")?.id ?? "")}
          className="hidden"
        />
      </div>
      <p className="text-caption text-ink-muted">هذا نموذج عرض فقط — لا تتم أي عملية دفع حقيقية.</p>

      <Button variant="primary" size="lg" fullWidth disabled={!selectedId} onClick={onNext} className="mt-2">
        مراجعة الطلب
      </Button>
    </div>
  );
}
