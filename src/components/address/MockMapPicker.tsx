import { useState } from "react";
import { MapPin, LocateFixed } from "lucide-react";

/** Purely cosmetic — no real maps SDK. Dragging just nudges the pin visually
 * and reports a slightly-jittered mock lat/lng back to the caller. */
export default function MockMapPicker({
  lat,
  lng,
  onChange,
}: {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
}) {
  const [nudge, setNudge] = useState({ x: 0, y: 0 });

  function handleRecenter() {
    const x = (Math.random() - 0.5) * 30;
    const y = (Math.random() - 0.5) * 20;
    setNudge({ x, y });
    onChange(lat + y * 0.0002, lng + x * 0.0002);
  }

  return (
    <div className="relative h-40 overflow-hidden rounded-2xl border border-line bg-light-sage/30">
      <div
        className="absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            "linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div
        className="absolute left-1/2 top-1/2 flex flex-col items-center transition-transform duration-300"
        style={{ transform: `translate(calc(-50% + ${nudge.x}px), calc(-50% + ${nudge.y}px))` }}
      >
        <MapPin size={30} className="text-terracotta" fill="#c98a6b" strokeWidth={1} />
        <span className="-mt-1 h-2 w-2 rounded-full bg-ink/30 blur-[2px]" />
      </div>
      <button
        type="button"
        onClick={handleRecenter}
        className="absolute bottom-2 end-2 flex h-9 w-9 items-center justify-center rounded-full bg-white text-deep-green shadow-card"
        aria-label="تحديد الموقع الحالي"
      >
        <LocateFixed size={16} />
      </button>
      <span className="absolute start-2 top-2 rounded-full bg-white/90 px-2.5 py-1 text-caption text-ink-muted">
        معاينة توضيحية للموقع
      </span>
    </div>
  );
}
