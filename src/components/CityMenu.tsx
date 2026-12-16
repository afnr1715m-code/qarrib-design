import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, MapPin, Search } from "lucide-react";
import { useCitiesStore } from "../store/citiesStore";
import { usePreferencesStore } from "../store/preferencesStore";
import { detectCity } from "../lib/geoCity";
import { groupCitiesByRegion } from "../lib/cities";

function useClickOutside(onOutside: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside();
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [onOutside]);
  return ref;
}

export default function CityMenu({ prominent = false }: { prominent?: boolean }) {
  const cities = useCitiesStore((s) => s.cities);
  const selectedCity = usePreferencesStore((s) => s.selectedCity);
  const setSelectedCity = usePreferencesStore((s) => s.setSelectedCity);
  const autoDetectAttempted = usePreferencesStore((s) => s.cityAutoDetectAttempted);
  const markAutoDetectAttempted = usePreferencesStore((s) => s.markCityAutoDetectAttempted);
  const [open, setOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locateFailed, setLocateFailed] = useState(false);
  const [query, setQuery] = useState("");
  const groups = useMemo(() => groupCitiesByRegion(cities, query), [cities, query]);
  const ref = useClickOutside(() => setOpen(false));

  useEffect(() => {
    if (selectedCity || autoDetectAttempted) return;
    markAutoDetectAttempted();
    detectCity(cities).then((city) => {
      if (city) setSelectedCity(city);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleUseMyLocation() {
    setLocating(true);
    setLocateFailed(false);
    detectCity(cities).then((city) => {
      setLocating(false);
      if (city) {
        setSelectedCity(city);
        setOpen(false);
      } else {
        setLocateFailed(true);
      }
    });
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={
          prominent
            ? "text-body-sm flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 font-semibold text-deep-green shadow-card transition-colors hover:border-deep-green"
            : "text-body-sm flex items-center gap-1 font-semibold text-ink transition-colors hover:text-deep-green"
        }
      >
        <MapPin size={prominent ? 15 : 14} className={prominent ? "shrink-0" : "hidden"} />
        {selectedCity ?? "كل مدن المملكة"}
        <ChevronDown size={15} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-full z-30 mt-2 max-h-80 w-56 overflow-y-auto rounded-2xl border border-line bg-white p-2 shadow-float start-0">
          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locating}
            className="text-caption mb-1 flex w-full items-center gap-1.5 rounded-xl border border-dashed border-deep-green px-2.5 py-2 text-start font-semibold text-deep-green transition-colors hover:bg-warm-cream disabled:opacity-60"
          >
            <MapPin size={13} className="shrink-0" />
            {locating ? "جارٍ تحديد موقعك..." : "استخدم موقعي الحالي"}
          </button>
          {locateFailed && (
            <p className="text-caption mb-1 px-2.5 text-terracotta">
              ما قدرنا نحدد موقعك — تأكد من السماح بالوصول للموقع من إعدادات المتصفح، أو اختر مدينتك يدويًا.
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              setSelectedCity(null);
              setOpen(false);
            }}
            className={`text-caption block w-full rounded-xl px-2.5 py-2 text-start font-semibold transition-colors hover:bg-warm-cream ${
              !selectedCity ? "text-deep-green" : "text-ink-muted"
            }`}
          >
            كل مدن المملكة
          </button>
          <div className="my-1 flex items-center gap-1.5 rounded-xl border border-line px-2.5 py-1.5">
            <Search size={13} className="shrink-0 text-ink-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن مدينة"
              aria-label="ابحث عن مدينة"
              className="text-caption w-full bg-transparent text-ink outline-none placeholder:text-ink-muted"
            />
          </div>
          {groups.map((group) => (
            <div key={group.region}>
              <p className="text-caption px-2.5 pt-2 pb-0.5 font-bold text-ink">{group.region}</p>
              {group.cities.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => {
                    setSelectedCity(city);
                    setOpen(false);
                    setQuery("");
                  }}
                  className={`text-caption block w-full rounded-xl px-2.5 py-2 text-start font-semibold transition-colors hover:bg-warm-cream ${
                    selectedCity === city ? "text-deep-green" : "text-ink-muted"
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          ))}
          {groups.length === 0 && <p className="text-caption px-2.5 py-2 text-ink-muted">لا توجد مدينة بهذا الاسم.</p>}
        </div>
      )}
    </div>
  );
}
