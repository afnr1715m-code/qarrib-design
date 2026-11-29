import { Package, Truck, MapPinCheck, Home } from "lucide-react";
import type { Order } from "../../types/domain";
import { statusIndex } from "../../lib/orderStatus";

const STEPS = [
  { label: "تم الشحن", icon: Package },
  { label: "في الطريق", icon: Truck },
  { label: "وصلت لمدينتك", icon: MapPinCheck },
  { label: "تم التسليم", icon: Home },
];

export default function ShipmentTimeline({ order }: { order: Order }) {
  const i = statusIndex(order.status);
  const stepIndex = i <= 1 ? 0 : i <= 3 ? 1 : i === 4 ? 2 : 3;

  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <div className="flex items-center">
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const done = idx <= stepIndex;
          const isLast = idx === STEPS.length - 1;
          return (
            <div key={step.label} className={`flex items-center ${isLast ? "" : "flex-1"}`}>
              <div className="flex flex-col items-center gap-1.5">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${
                    done ? "bg-deep-green text-white" : "bg-warm-beige text-ink-muted"
                  }`}
                >
                  <Icon size={15} />
                </span>
                <span className={`text-caption text-center ${done ? "font-semibold text-ink" : "text-ink-muted"}`}>
                  {step.label}
                </span>
              </div>
              {!isLast && <span className={`mx-1.5 h-0.5 flex-1 ${idx < stepIndex ? "bg-deep-green" : "bg-line"}`} />}
            </div>
          );
        })}
      </div>
      <p className="text-caption mt-4 text-center text-ink-muted">تختلف مدة وصول الشحنات حسب الوجهة — معاينة توضيحية.</p>
    </div>
  );
}
