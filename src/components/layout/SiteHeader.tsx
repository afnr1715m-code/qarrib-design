import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ChevronDown, Menu, X, CircleUser, Store, UserPlus, LogIn } from "lucide-react";
import HorizontalLogo from "../HorizontalLogo";
import Button from "../ui/Button";
import { useCategoriesStore } from "../../store/categoriesStore";
import { useAuthStore } from "../../store/authStore";
import { useReviewsStore } from "../../store/reviewsStore";
import { useReviewSeenStore } from "../../store/reviewSeenStore";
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

const MOBILE_ICON_LINK =
  "flex flex-col items-center gap-0.5 rounded-xl px-1 py-1 text-deep-green transition-colors active:bg-warm-beige/60";
const MOBILE_ICON_LABEL = "whitespace-nowrap text-[0.625rem] font-semibold leading-tight text-ink";

export default function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const role = useAuthStore((s) => s.role);
  const myReviews = useReviewsStore((s) => s.myReviews);
  const seenReplies = useReviewSeenStore((s) => s.seen);
  const hasUnseenReply = myReviews.some(
    (r) => r.sellerRepliedAt && seenReplies[r.id] !== r.sellerRepliedAt
  );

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
            استكشف
          </NavLink>
          <CategoriesMenu />
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <Link
            to={role === "customer" ? "/account" : "/login"}
            className="text-body-sm relative flex items-center gap-1.5 font-semibold text-ink transition-colors hover:text-deep-green"
          >
            {role === "customer" && <CircleUser size={15} />}
            {role === "customer" ? "حسابي" : "تسجيل الدخول"}
            {role === "customer" && hasUnseenReply && (
              <span className="absolute -top-1 -end-1.5 h-2 w-2 rounded-full bg-terracotta" aria-label="رد جديد" />
            )}
          </Link>
          <Link to="/join">
            <Button variant="primary" size="md">
              انضم بمشروعك
            </Button>
          </Link>
        </div>

        {/* Phones: quick icons for the three main actions, next to the menu button. */}
        <div className="flex items-center gap-1.5 md:hidden">
          <Link to="/join" className={MOBILE_ICON_LINK}>
            <Store size={19} strokeWidth={1.8} />
            <span className={MOBILE_ICON_LABEL}>مشروع جديد</span>
          </Link>
          {role !== "customer" && (
            <Link to="/login?mode=signup" className={MOBILE_ICON_LINK}>
              <UserPlus size={19} strokeWidth={1.8} />
              <span className={MOBILE_ICON_LABEL}>عميل جديد</span>
            </Link>
          )}
          <Link to={role === "customer" ? "/account" : "/login"} className={`${MOBILE_ICON_LINK} relative`}>
            {role === "customer" ? <CircleUser size={19} strokeWidth={1.8} /> : <LogIn size={19} strokeWidth={1.8} />}
            <span className={MOBILE_ICON_LABEL}>{role === "customer" ? "حسابي" : "دخول"}</span>
            {role === "customer" && hasUnseenReply && (
              <span className="absolute top-0.5 end-2 h-2 w-2 rounded-full bg-terracotta" aria-label="رد جديد" />
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="القائمة"
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-warm-cream px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            <Link to="/" onClick={() => setMobileOpen(false)} className="text-body-sm font-semibold text-ink">
              الرئيسية
            </Link>
            <Link to="/explore" onClick={() => setMobileOpen(false)} className="text-body-sm font-semibold text-ink">
              استكشف
            </Link>
            <CategoriesMenu />
            <Link
              to={role === "customer" ? "/account" : "/login"}
              onClick={() => setMobileOpen(false)}
              className="text-body-sm relative flex items-center gap-1.5 font-semibold text-ink"
            >
              {role === "customer" && <CircleUser size={15} />}
              {role === "customer" ? "حسابي" : "تسجيل الدخول"}
              {role === "customer" && hasUnseenReply && (
                <span className="h-2 w-2 rounded-full bg-terracotta" aria-label="رد جديد" />
              )}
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
