import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ChevronDown, Menu, X } from "lucide-react";
import HorizontalLogo from "../HorizontalLogo";
import Button from "../ui/Button";
import { useCategoriesStore } from "../../store/categoriesStore";
import { useCitiesStore } from "../../store/citiesStore";
import { usePreferencesStore } from "../../store/preferencesStore";
import { getMainCategories, getSubcategories } from "../../lib/categoryHierarchy";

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

function CityMenu() {
  const cities = useCitiesStore((s) => s.cities);
  const selectedCity = usePreferencesStore((s) => s.selectedCity);
  const setSelectedCity = usePreferencesStore((s) => s.setSelectedCity);
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => setOpen(false));

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="text-body-sm flex items-center gap-1 font-semibold text-ink transition-colors hover:text-deep-green"
      >
        {selectedCity ?? "كل المدن"}
        <ChevronDown size={15} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-full z-30 mt-2 max-h-72 w-52 overflow-y-auto rounded-2xl border border-line bg-white p-2 shadow-float start-0">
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
            كل المدن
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

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-warm-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:h-20 md:px-8">
        <Link to="/" aria-label="قَرِّب">
          <HorizontalLogo />
        </Link>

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
          <CityMenu />
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <Link to="/login" className="text-body-sm font-semibold text-ink transition-colors hover:text-deep-green">
            تسجيل الدخول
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
            <CityMenu />
            <Link to="/login" onClick={() => setMobileOpen(false)} className="text-body-sm font-semibold text-ink">
              تسجيل الدخول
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
