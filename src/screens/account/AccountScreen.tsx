import { useNavigate } from "react-router-dom";
import {
  User,
  MapPin,
  Heart,
  Bell,
  CreditCard,
  HelpCircle,
  FileText,
  Store,
  Bike,
  LogOut,
  ChevronLeft,
} from "lucide-react";
import HorizontalLogo from "../../components/HorizontalLogo";
import { useAuthStore } from "../../store/authStore";
import { useNotificationsStore } from "../../store/notificationsStore";

function MenuRow({
  icon,
  label,
  badge,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  badge?: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl bg-white px-4 py-3.5 text-start transition-colors active:bg-warm-cream/60"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-warm-beige text-deep-green">
        {icon}
      </span>
      <span className="text-body-sm flex-1 font-semibold text-ink">{label}</span>
      {!!badge && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-terracotta px-1.5 text-caption font-bold text-white">
          {badge}
        </span>
      )}
      <ChevronLeft size={16} className="text-ink-muted" />
    </button>
  );
}

export default function AccountScreen() {
  const navigate = useNavigate();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const name = useAuthStore((s) => s.name);
  const phone = useAuthStore((s) => s.phone);
  const logout = useAuthStore((s) => s.logout);
  const unreadCount = useNotificationsStore((s) => s.unreadCount());

  return (
    <div className="flex min-h-full flex-col gap-5 pb-6 pt-4">
      <div className="px-5">
        <HorizontalLogo />
      </div>

      <div className="mx-5 flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
          <User size={24} />
        </span>
        {isLoggedIn ? (
          <div className="flex-1">
            <p className="text-h3 text-ink">{name || "عميلة قَرِّب"}</p>
            <p className="text-body-sm text-ink-muted" dir="ltr">
              {phone}
            </p>
          </div>
        ) : (
          <div className="flex-1">
            <p className="text-h3 text-ink">مرحبًا بك في قَرِّب</p>
            <button
              type="button"
              onClick={() => navigate("/account/login")}
              className="text-body-sm font-semibold text-deep-green"
            >
              تسجيل الدخول / إنشاء حساب
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 px-5">
        <MenuRow icon={<User size={16} />} label="الملف الشخصي" onClick={() => navigate("/account/profile")} />
        <MenuRow icon={<MapPin size={16} />} label="العناوين" onClick={() => navigate("/account/addresses")} />
        <MenuRow icon={<Heart size={16} />} label="المفضلة" onClick={() => navigate("/account/favorites")} />
        <MenuRow
          icon={<Bell size={16} />}
          label="الإشعارات"
          badge={unreadCount}
          onClick={() => navigate("/account/notifications")}
        />
        <MenuRow icon={<CreditCard size={16} />} label="طرق الدفع" onClick={() => navigate("/account/payment-methods")} />
      </div>

      <div className="flex flex-col gap-2 px-5">
        <p className="text-caption px-1 font-semibold uppercase tracking-wide text-ink-muted">انضمي إلينا</p>
        <MenuRow icon={<Store size={16} />} label="انضمي كبائعة" onClick={() => navigate("/account/join/seller")} />
        <MenuRow icon={<Bike size={16} />} label="انضمي كمندوبة توصيل" onClick={() => navigate("/account/join/courier")} />
      </div>

      <div className="flex flex-col gap-2 px-5">
        <MenuRow icon={<HelpCircle size={16} />} label="المساعدة والدعم" onClick={() => navigate("/account/help")} />
        <MenuRow icon={<FileText size={16} />} label="الشروط والأحكام" onClick={() => navigate("/account/legal/terms")} />
        <MenuRow icon={<FileText size={16} />} label="سياسة الخصوصية" onClick={() => navigate("/account/legal/privacy")} />
      </div>

      {isLoggedIn && (
        <div className="px-5">
          <button
            type="button"
            onClick={logout}
            className="text-body-sm flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-white py-3 font-semibold text-terracotta"
          >
            <LogOut size={15} /> تسجيل الخروج
          </button>
        </div>
      )}
    </div>
  );
}
