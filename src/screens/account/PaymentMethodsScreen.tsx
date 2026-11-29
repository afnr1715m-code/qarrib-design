import { useNavigate } from "react-router-dom";
import { CreditCard, Smartphone, Wallet, Banknote, Plus, Trash2, Check } from "lucide-react";
import type { PaymentMethodType } from "../../types/domain";
import { usePaymentMethodsStore } from "../../store/paymentMethodsStore";
import ScreenHeader from "../../components/nav/ScreenHeader";
import StackScreen from "../../components/layout/StackScreen";
import Button from "../../components/ui/Button";

const ICON: Record<PaymentMethodType, typeof CreditCard> = {
  mada: CreditCard,
  "apple-pay": Smartphone,
  card: Wallet,
  cod: Banknote,
};

export default function PaymentMethodsScreen() {
  const navigate = useNavigate();
  const methods = usePaymentMethodsStore((s) => s.methods);
  const removeMethod = usePaymentMethodsStore((s) => s.removeMethod);
  const setDefault = usePaymentMethodsStore((s) => s.setDefault);

  return (
    <StackScreen
      header={<ScreenHeader title="طرق الدفع" />}
      footer={
        <Button
          variant="primary"
          size="lg"
          fullWidth
          icon={<Plus size={16} />}
          onClick={() => navigate("/account/payment-methods/new")}
        >
          إضافة طريقة دفع
        </Button>
      }
    >
      <div className="flex flex-col gap-2.5 px-5 py-4">
        {methods.map((m) => {
          const Icon = ICON[m.type];
          return (
            <div key={m.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-warm-beige text-deep-green">
                <Icon size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-body-sm font-semibold text-ink">{m.label}</p>
                {m.isDefault && (
                  <span className="text-caption flex items-center gap-0.5 font-semibold text-deep-green">
                    <Check size={11} /> افتراضي
                  </span>
                )}
              </div>
              {!m.isDefault && (
                <button type="button" onClick={() => setDefault(m.id)} className="text-caption font-semibold text-deep-green">
                  تعيين كافتراضي
                </button>
              )}
              {methods.length > 1 && (
                <button type="button" onClick={() => removeMethod(m.id)} aria-label="حذف" className="text-terracotta">
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          );
        })}
        <p className="text-caption text-ink-muted">هذه معاينة توضيحية — لا تتم أي عملية دفع حقيقية.</p>
      </div>
    </StackScreen>
  );
}
