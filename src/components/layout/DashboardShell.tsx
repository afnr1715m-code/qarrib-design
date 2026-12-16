import { Suspense, useState } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { Menu, X, LogOut } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import HorizontalLogo from "../HorizontalLogo";
import Button from "../ui/Button";
import { useAuthStore } from "../../store/authStore";
import useScrollTopOnRouteChange from "../../hooks/useScrollTopOnRouteChange";
import { PageSkeleton } from "../ui/Skeleton";

export interface DashboardNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

function SidebarNav({ navItems, onNavigate }: { navItems: DashboardNavItem[]; onNavigate: () => void }) {
  return (
    <nav className="flex flex-col gap-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `text-body-sm flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 font-semibold transition-colors ${
                isActive ? "bg-deep-green text-white" : "text-ink hover:bg-warm-cream"
              }`
            }
          >
            <Icon size={16} />
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );
}

export default function DashboardShell({
  navItems,
  roleOk,
  guardTitle,
  guardBody,
}: {
  navItems: DashboardNavItem[];
  roleOk: boolean;
  guardTitle: string;
  guardBody: string;
}) {
  useScrollTopOnRouteChange();
  const [mobileOpen, setMobileOpen] = useState(false);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  if (!roleOk) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-warm-cream px-6 text-center">
        <HorizontalLogo />
        <p className="text-h2 text-ink">{guardTitle}</p>
        <p className="text-body-sm max-w-xs text-ink-muted">{guardBody}</p>
        <Link to="/login">
          <Button variant="primary">تسجيل الدخول</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-svh flex-col bg-warm-cream">
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-white px-4 py-3 md:hidden">
        <Link to="/">
          <HorizontalLogo />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="القائمة"
          className="flex h-10 w-10 items-center justify-center rounded-full text-ink"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>
      {mobileOpen && (
        <div className="border-b border-line bg-white px-4 py-3 md:hidden">
          <SidebarNav navItems={navItems} onNavigate={() => setMobileOpen(false)} />
          <button
            type="button"
            onClick={handleLogout}
            className="text-body-sm mt-2 flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 font-semibold text-terracotta"
          >
            <LogOut size={16} /> تسجيل الخروج
          </button>
        </div>
      )}

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6 md:px-8">
        <aside className="hidden w-60 shrink-0 flex-col gap-4 md:flex">
          <Link to="/" className="px-1">
            <HorizontalLogo />
          </Link>
          <SidebarNav navItems={navItems} onNavigate={() => {}} />
          <button
            type="button"
            onClick={handleLogout}
            className="text-body-sm mt-auto flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-start font-semibold text-terracotta transition-colors hover:bg-terracotta-soft/20"
          >
            <LogOut size={16} /> تسجيل الخروج
          </button>
        </aside>

        <main className="min-w-0 flex-1">
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
