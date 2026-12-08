import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ChevronDown, Menu, X, MapPin, Heart } from "lucide-react";
import HorizontalLogo from "../HorizontalLogo";
import Button from "../ui/Button";
import { useCategoriesStore } from "../../store/categoriesStore";
import { useCitiesStore } from "../../store/citiesStore";
import { usePreferencesStore } from "../../store/preferencesStore";
import { useAuthStore } from "../../store/authStore";
import { getMainCategories, getSubcategories } from "../../lib/categoryHierarchy";
import { detectCity } from "../../lib/geoCity";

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

function CategoriesMenu() {
  const navigate = useNavigate();
  const categories = useCategoriesStore((s) => s.categories);
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => setOpen(false));

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="text-body-sm flex items-center gap-1 font-semibold text-ink transition-colors hover:text-deep-green"
      >
        التصنيفات
        <ChevronDown size={15} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-full z-30 mt-2 grid w-[90vw] max-w-xs grid-cols-2 gap-x-6 gap-y-4 rounded-2xl border border-line bg-white p-4 shadow-float start-0 sm:w-[32rem] sm:max-w-none sm:grid-cols-3">
          {getMainCategories(categories).map((main) => {
            const subs = getSubcategories(categories, main.id);
            return (
              <div key={main.id} className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate(`/category/${main.id}`);
                  }}
                  className="text-body-sm truncate text-start font-bold text-ink transition-colors hover:text-deep-green"
                >
                  {main.label}
                </button>
                {subs.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate(`/explore?category=${sub.id}`);
                    }}
                    className="text-caption truncate text-start text-ink-muted transition-colors hover:text-deep-green"
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CityMenu({ prominent = false }: { prominent?: boolean }) {
  const cities = useCitiesStore((s) => s.cities);
  const selectedCity = usePreferencesStore((s) => s.selectedCity);
  const setSelectedCity = usePreferencesStore((s) => s.setSelectedCity);
  const autoDetectAttempted = usePreferencesStore((s) => s.cityAutoDetectAttempted);
  const markAutoDetectAttempted = usePreferencesStore((s) => s.markCityAutoDetectAttempted);
  const [open, setOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locateFailed, setLocateFailed] = useState(false);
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
              ما قدرنا نحدد موقعك — تأكدي من السماح بالوصول للموقع من إعدادات المتصفح، أو اختاري مدينتك يدويًا.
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
          {cities.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => {
                setSelectedCity(city);
                setOpen(false);
              }}
              className={`text-caption block w-full rounded-xl px-2.5 py-2 text-start font-semibold transition-colors hover:bg-warm-cream ${
                selectedCity === city ? "text-deep-green" : "text-ink-muted"
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const role = useAuthStore((s) => s.role);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-warm-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:h-20 md:px-8">
        <div className="flex items-center gap-3">
          <Link to="/" aria-label="قَرِّب">
            <HorizontalLogo />
          </Link>
          <CityMenu prominent />
        </div>

        <nav className="hidden items-center gap-6 md:flex">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `text-body-sm font-semibold transition-colors hover:text-deep-green ${isActive ? "text-deep-green" : "text-ink"}`
            }
          >
            الرئيسية
          </NavLink>
          <NavLink
            to="/explore"
            className={({ isActive }) =>
              `text-body-sm font-semibold transition-colors hover:text-deep-green ${isActive ? "text-deep-green" : "text-ink"}`
            }
          >
            استكشف المشاريع
          </NavLink>
          <CategoriesMenu />
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <Link
            to={role === "customer" ? "/account" : "/login"}
            className="text-body-sm flex items-center gap-1.5 font-semibold text-ink transition-colors hover:text-deep-green"
          >
            {role === "customer" && <Heart size={15} />}
            {role === "customer" ? "حسابي" : "تسجيل الدخول"}
          </Link>
          <Link to="/join">
            <Button variant="primary" size="md">
              انضم بمشروعك
            </Button>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="القائمة"
          className="flex h-10 w-10 items-center justify-center rounded-full text-ink md:hidden"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-warm-cream px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            <Link to="/" onClick={() => setMobileOpen(false)} className="text-body-sm font-semibold text-ink">
              الرئيسية
            </Link>
            <Link to="/explore" onClick={() => setMobileOpen(false)} className="text-body-sm font-semibold text-ink">
              استكشف المشاريع
            </Link>
            <CategoriesMenu />
            <Link
              to={role === "customer" ? "/account" : "/login"}
              onClick={() => setMobileOpen(false)}
              className="text-body-sm flex items-center gap-1.5 font-semibold text-ink"
            >
              {role === "customer" && <Heart size={15} />}
              {role === "customer" ? "حسابي" : "تسجيل الدخول"}
            </Link>
            <Link to="/join" onClick={() => setMobileOpen(false)}>
              <Button variant="primary" size="md" fullWidth>
                انضم بمشروعك
              </Button>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
