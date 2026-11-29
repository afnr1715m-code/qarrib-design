import { useState } from "react";
import { Check, Clock, CalendarClock } from "lucide-react";
import Button from "../ui/Button";

export type DeliveryTimingChoice = "now" | { scheduledFor: string };

const SCHEDULE_SLOTS = ["اليوم ٤-٦ م", "اليوم ٦-٨ م", "غدًا ١٠ ص-١٢ م", "غدًا ٤-٦ م"];

export default function TimingStep({
  allowScheduled,
  value,
  onChange,
  onNext,
}: {
  allowScheduled: boolean;
  value: DeliveryTimingChoice;
  onChange: (value: DeliveryTimingChoice) => void;
  onNext: () => void;
}) {
  const [customSlot, setCustomSlot] = useState<string | null>(typeof value === "object" ? value.scheduledFor : null);

  return (
    <div className="flex flex-col gap-4 px-5 py-4">
      <h2 className="text-h2 text-ink">موعد التوصيل</h2>

      <button
        type="button"
        onClick={() => onChange("now")}
        className={`flex items-center gap-3 rounded-2xl border p-4 text-start transition-colors ${
          value === "now" ? "border-deep-green bg-light-sage/30" : "border-line bg-white"
        }`}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-warm-beige text-deep-green">
          <Clock size={15} />
        </span>
        <span className="flex-1">
          <span className="text-body-sm block font-semibold text-ink">توصيل فوري</span>
          <span className="text-caption block text-ink-muted">أقرب وقت ممكن بعد تجهيز الطلب</span>
        </span>
        {value === "now" && <Check size={18} className="text-deep-green" />}
      </button>

      {allowScheduled && (
        <div>
          <p className="text-body-sm mb-2 flex items-center gap-1.5 font-semibold text-ink">
            <CalendarClock size={15} /> أو جدوليه لوقت لاحق
          </p>
          <div className="grid grid-cols-2 gap-2">
            {SCHEDULE_SLOTS.map((slot) => {
              const active = typeof value === "object" && value.scheduledFor === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => {
                    setCustomSlot(slot);
                    onChange({ scheduledFor: slot });
                  }}
                  className={`text-body-sm rounded-xl border px-3 py-2.5 transition-colors ${
                    active ? "border-deep-green bg-light-sage/30 font-semibold text-deep-green" : "border-line text-ink"
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
          {customSlot && <p className="text-caption mt-2 text-ink-muted">تم اختيار: {customSlot}</p>}
        </div>
      )}

      <Button variant="primary" size="lg" fullWidth onClick={onNext} className="mt-2">
        التالي
      </Button>
    </div>
  );
}
