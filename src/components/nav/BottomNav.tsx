import { NavLink } from "react-router-dom";
import { Home, Compass, ShoppingBag, ClipboardList, User } from "lucide-react";
import { useCartStore } from "../../store/cartStore";

const ITEMS = [
  { to: "/", label: "الرئيسية", icon: Home, end: true },
  { to: "/explore", label: "استكشف", icon: Compass },
  { to: "/cart", label: "السلة", icon: ShoppingBag, badge: true },
  { to: "/orders", label: "طلباتي", icon: ClipboardList },
  { to: "/account", label: "حسابي", icon: User },
];

export default function BottomNav() {
  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));

  return (
    <nav className="absolute inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-sm">
      <div className="flex items-center justify-between">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className="flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 transition-transform active:scale-95"
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`relative flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-200 ${
                      isActive ? "bg-deep-green" : "bg-transparent"
                    }`}
                  >
                    <Icon size={19} strokeWidth={isActive ? 2.1 : 1.6} className={isActive ? "text-white" : "text-ink-muted"} />
                    {item.badge && cartCount > 0 && (
                      <span className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta px-1 text-[0.5625rem] font-bold text-white">
                        {cartCount}
                      </span>
                    )}
                  </span>
                  <span className={`text-caption ${isActive ? "font-bold text-deep-green" : "text-ink-muted"}`}>
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
