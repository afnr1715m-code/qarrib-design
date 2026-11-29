import { Phone, MapPin, Bike } from "lucide-react";
import type { Courier } from "../../types/domain";

export default function CourierCard({ courier }: { courier: Courier }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4">
      <div className="relative h-28 overflow-hidden rounded-xl bg-light-sage/40">
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              "linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />
        <span className="absolute start-1/3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-deep-green text-white shadow-card">
          <Bike size={15} />
        </span>
        <span className="absolute end-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white text-terracotta shadow-card">
          <MapPin size={15} fill="#c98a6b" strokeWidth={0} />
        </span>
        {courier.etaLabel && (
          <span className="absolute bottom-2 start-2 rounded-full bg-white/90 px-2.5 py-1 text-caption font-semibold text-deep-green">
            {courier.etaLabel}
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-warm-beige text-deep-green">
          <Bike size={17} />
        </span>
        <div className="flex-1">
          <p className="text-body-sm font-semibold text-ink">{courier.name}</p>
          <p className="text-caption text-ink-muted">مندوب التوصيل</p>
        </div>
        <a
          href={`tel:${courier.phone}`}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-deep-green text-white"
          aria-label="اتصال بالمندوب"
        >
          <Phone size={16} />
        </a>
      </div>
    </div>
  );
}
