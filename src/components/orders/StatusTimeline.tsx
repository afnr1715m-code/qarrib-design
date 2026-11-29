import { Check } from "lucide-react";
import type { Order } from "../../types/domain";
import { ORDER_STATUS_SEQUENCE, ORDER_STATUS_LABEL, statusIndex } from "../../lib/orderStatus";

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" });
}

export default function StatusTimeline({ order }: { order: Order }) {
  const currentIndex = statusIndex(order.status);

  return (
    <div className="flex flex-col">
      {ORDER_STATUS_SEQUENCE.map((status, i) => {
        const done = i <= currentIndex;
        const historyEntry = order.statusHistory.find((h) => h.status === status);
        const isLast = i === ORDER_STATUS_SEQUENCE.length - 1;
        return (
          <div key={status} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                  done ? "bg-deep-green text-white" : "bg-warm-beige text-ink-muted"
                }`}
              >
                {done ? <Check size={14} strokeWidth={2.5} /> : <span className="h-1.5 w-1.5 rounded-full bg-ink-muted" />}
              </span>
              {!isLast && <span className={`w-0.5 flex-1 ${done ? "bg-deep-green" : "bg-line"}`} style={{ minHeight: 28 }} />}
            </div>
            <div className="pb-6">
              <p className={`text-body-sm font-semibold ${done ? "text-ink" : "text-ink-muted"}`}>
                {ORDER_STATUS_LABEL[status]}
              </p>
              {historyEntry && <p className="text-caption text-ink-muted">{formatTime(historyEntry.at)}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
