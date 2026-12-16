import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { useCitiesStore } from "../store/citiesStore";
import { groupCitiesByRegion } from "../lib/cities";

/** Searchable city dropdown, grouped by region. Styled like the app's other
 * form fields. `allLabel` adds a "كل المدن"-style option whose value is "all"
 * (for filters); without it, the empty value shows `placeholder` (for forms). */
export default function CityPicker({
  value,
  onChange,
  allLabel,
  placeholder = "اختر المدينة",
  invalid = false,
  className = "",
  id,
}: {
  value: string;
  onChange: (city: string) => void;
  allLabel?: string;
  placeholder?: string;
  invalid?: boolean;
  className?: string;
  id?: string;
}) {
  const cities = useCitiesStore((s) => s.cities);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const groups = useMemo(() => groupCitiesByRegion(cities, query), [cities, query]);

  useEffect(() => {
    if (!open) return;
    searchRef.current?.focus();
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handle);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handle);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  function pick(city: string) {
    onChange(city);
    setOpen(false);
    setQuery("");
  }

  const label = value === "all" && allLabel ? allLabel : value || placeholder;
  const isPlaceholder = !value || (value === "all" && !allLabel);

  return (
    <div className={`relative ${className}`} ref={ref}>
      <button
        id={id}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={invalid || undefined}
        className={`text-body-sm flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-3 text-start outline-none focus:border-primary-green ${
          invalid ? "border-terracotta" : "border-line"
        } ${isPlaceholder ? "text-ink-muted" : "text-ink"}`}
      >
        <span className="truncate">{label}</span>
        <ChevronDown size={16} className={`shrink-0 text-ink-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute top-full z-30 mt-1.5 w-full min-w-56 rounded-2xl border border-line bg-white p-2 shadow-float start-0">
          <div className="mb-1.5 flex items-center gap-2 rounded-xl border border-line px-3 py-2">
            <Search size={14} className="shrink-0 text-ink-muted" />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن مدينة أو منطقة"
              className="text-body-sm w-full bg-transparent text-ink outline-none placeholder:text-ink-muted"
            />
          </div>
          <div role="listbox" className="max-h-72 overflow-y-auto">
            {allLabel && !query && (
              <button
                type="button"
                role="option"
                aria-selected={value === "all"}
                onClick={() => pick("all")}
                className={`text-body-sm block w-full rounded-xl px-2.5 py-2 text-start font-semibold transition-colors hover:bg-warm-cream ${
                  value === "all" ? "text-deep-green" : "text-ink"
                }`}
              >
                {allLabel}
              </button>
            )}
            {groups.map((group) => (
              <div key={group.region}>
                <p className="text-caption px-2.5 pt-2 pb-1 font-bold text-ink-muted">{group.region}</p>
                {group.cities.map((city) => (
                  <button
                    key={city}
                    type="button"
                    role="option"
                    aria-selected={value === city}
                    onClick={() => pick(city)}
                    className={`text-body-sm block w-full rounded-xl px-2.5 py-1.5 text-start transition-colors hover:bg-warm-cream ${
                      value === city ? "font-semibold text-deep-green" : "text-ink"
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>
            ))}
            {groups.length === 0 && <p className="text-caption px-2.5 py-3 text-ink-muted">لا توجد مدينة بهذا الاسم.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
