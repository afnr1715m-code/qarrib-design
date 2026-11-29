import { MapPin, Clock, CreditCard, Store } from "lucide-react";
import type { Address } from "../../types/domain";
import type { CartGroup } from "../../lib/cart";
import { formatSar } from "../../lib/pricing";
import type { DeliveryTimingChoice } from "./TimingStep";
import Button from "../ui/Button";

function timingLabel(timing: DeliveryTimingChoice): string {
  return timing === "now" ? "توصيل فوري" : `موعد مجدول: ${timing.scheduledFor}`;
}

export default function ReviewStep({
  groups,
  address,
  paymentLabel,
  timing,
  subtotal,
  deliveryFees,
  discount,
  total,
  onConfirm,
  submitting,
}: {
  groups: CartGroup[];
  address: Address;
  paymentLabel: string;
  timing: DeliveryTimingChoice;
  subtotal: number;
  deliveryFees: number;
  discount: number;
  total: number;
  onConfirm: () => void;
  submitting: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 px-5 py-4">
      <h2 className="text-h2 text-ink">مراجعة الطلب</h2>

      <div className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-4">
        <div className="flex items-start gap-3">
          <MapPin size={16} className="mt-0.5 text-deep-green" />
          <div className="flex-1 text-body-sm">
            <span className="block font-semibold text-ink">{address.label}</span>
            <span className="text-caption block text-ink-muted">
              {address.city} · {address.district} · {address.street}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 border-t border-line pt-2.5">
          <Clock size={16} className="text-deep-green" />
          <span className="text-body-sm text-ink">{timingLabel(timing)}</span>
        </div>
        <div className="flex items-center gap-3 border-t border-line pt-2.5">
          <CreditCard size={16} className="text-deep-green" />
          <span className="text-body-sm text-ink">{paymentLabel}</span>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {groups.map((group) => (
          <div key={group.businessId} className="rounded-2xl border border-line bg-white p-4">
            <div className="mb-2 flex items-center gap-2">
              <Store size={14} className="text-deep-green" />
              <span className="text-body-sm font-semibold text-ink">{group.businessName}</span>
            </div>
            <ul className="flex flex-col gap-1.5">
              {group.items.map((item) => (
                <li key={item.id} className="text-caption flex items-center justify-between text-ink-muted">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span>{formatSar(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-4">
        <div className="text-body-sm flex items-center justify-between text-ink-muted">
          <span>المجموع الفرعي</span>
          <span>{formatSar(subtotal)}</span>
        </div>
        <div className="text-body-sm flex items-center justify-between text-ink-muted">
          <span>رسوم التوصيل</span>
          <span>{formatSar(deliveryFees)}</span>
        </div>
        {discount > 0 && (
          <div className="text-body-sm flex items-center justify-between text-terracotta">
            <span>الخصم</span>
            <span>-{formatSar(discount)}</span>
          </div>
        )}
        <div className="text-body-sm flex items-center justify-between border-t border-line pt-2 font-bold text-ink">
          <span>الإجمالي</span>
          <span>{formatSar(total)}</span>
        </div>
      </div>

      <p className="text-caption text-ink-muted">قد تختلف أوقات وصول الطلبات حسب كل متجر.</p>

      <Button variant="primary" size="lg" fullWidth onClick={onConfirm} disabled={submitting} className="mt-1">
        {submitting ? "جاري تأكيد الطلب..." : "تأكيد الطلب"}
      </Button>
    </div>
  );
}
