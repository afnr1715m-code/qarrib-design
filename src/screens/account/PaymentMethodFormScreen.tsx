import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { PaymentMethodType } from "../../types/domain";
import { usePaymentMethodsStore } from "../../store/paymentMethodsStore";
import ScreenHeader from "../../components/nav/ScreenHeader";
import StackScreen from "../../components/layout/StackScreen";
import PillTabs from "../../components/ui/PillTabs";
import Button from "../../components/ui/Button";

const TYPE_OPTIONS: { value: PaymentMethodType; label: string }[] = [
  { value: "mada", label: "مدى" },
  { value: "apple-pay", label: "Apple Pay" },
  { value: "card", label: "بطاقة ائتمانية" },
  { value: "cod", label: "الدفع عند الاستلام" },
];

function defaultLabel(type: PaymentMethodType, digits: string): string {
  if (type === "mada") return `مدى •••• ${digits || "0000"}`;
  if (type === "card") return `بطاقة •••• ${digits || "0000"}`;
  if (type === "apple-pay") return "Apple Pay";
  return "الدفع عند الاستلام";
}

export default function PaymentMethodFormScreen() {
  const navigate = useNavigate();
  const addMethod = usePaymentMethodsStore((s) => s.addMethod);

  const [type, setType] = useState<PaymentMethodType>("mada");
  const [digits, setDigits] = useState("");

  const needsDigits = type === "mada" || type === "card";

  return (
    <StackScreen header={<ScreenHeader title="إضافة طريقة دفع" />}>
      <div className="flex flex-col gap-5 px-5 py-4">
        <div>
          <p className="text-body-sm mb-2 font-semibold text-ink">نوع الدفع</p>
          <PillTabs options={TYPE_OPTIONS} value={type} onChange={setType} />
        </div>

        {needsDigits && (
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">آخر 4 أرقام من البطاقة</span>
            <input
              value={digits}
              onChange={(e) => setDigits(e.target.value.replace(/\D/g, "").slice(0, 4))}
              dir="ltr"
              maxLength={4}
              inputMode="numeric"
              placeholder="0000"
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-ink outline-none focus:border-primary-green"
            />
          </label>
        )}

        <p className="text-caption text-ink-muted">هذه معاينة توضيحية — لا تُحفظ بيانات دفع حقيقية ولا تتم أي عملية دفع.</p>

        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={needsDigits && digits.length < 4}
          onClick={() => {
            addMethod({ type, label: defaultLabel(type, digits) });
            navigate("/account/payment-methods", { replace: true });
          }}
        >
          حفظ طريقة الدفع
        </Button>
      </div>
    </StackScreen>
  );
}
