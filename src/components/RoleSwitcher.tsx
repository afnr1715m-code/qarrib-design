import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Heart, Store, ShieldCheck, Settings2, X } from "lucide-react";
import { useAuthStore } from "../store/authStore";
import { useCustomersStore } from "../store/customersStore";

const ROLE_META = {
  visitor: { label: "الزائر", icon: User },
  customer: { label: "العميل", icon: Heart },
  seller: { label: "صاحب المشروع", icon: Store },
  admin: { label: "الإدارة", icon: ShieldCheck },
} as const;

/** Demo-only convenience widget — lets whoever is testing the prototype jump
 * between the four experiences without a real login flow. */
export default function RoleSwitcher() {
  const [open, setOpen] = useState(false);
  const role = useAuthStore((s) => s.role);
  const loginAsSeller = useAuthStore((s) => s.loginAsSeller);
  const loginAsAdmin = useAuthStore((s) => s.loginAsAdmin);
  const loginAsCustomer = useAuthStore((s) => s.loginAsCustomer);
  const logout = useAuthStore((s) => s.logout);
  const findOrCreateByPhone = useCustomersStore((s) => s.findOrCreateByPhone);
  const navigate = useNavigate();

  const CurrentIcon = ROLE_META[role].icon;

  return (
    <div className="fixed bottom-4 end-4 z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="flex w-60 flex-col gap-1.5 rounded-2xl border border-line bg-white p-3 shadow-float">
          <p className="text-caption px-1 pb-1 font-bold uppercase tracking-wide text-ink-muted">
            تجربة تعرض الواجهات الثلاث
          </p>
          <button
            type="button"
            onClick={() => {
              logout();
              setOpen(false);
              navigate("/");
            }}
            className={`text-body-sm flex items-center gap-2 rounded-xl px-3 py-2 text-start font-semibold transition-colors ${
              role === "visitor" ? "bg-light-sage/50 text-deep-green" : "text-ink hover:bg-warm-cream"
            }`}
          >
            <User size={16} /> عرض كزائر
          </button>
          <button
            type="button"
            onClick={() => {
              const customerId = findOrCreateByPhone("عميلة تجريبية", "0500000000");
              loginAsCustomer(customerId);
              setOpen(false);
              navigate("/account");
            }}
            className={`text-body-sm flex items-center gap-2 rounded-xl px-3 py-2 text-start font-semibold transition-colors ${
              role === "customer" ? "bg-light-sage/50 text-deep-green" : "text-ink hover:bg-warm-cream"
            }`}
          >
            <Heart size={16} /> حساب عميلة
          </button>
          <button
            type="button"
            onClick={() => {
              loginAsSeller("proj1");
              setOpen(false);
              navigate("/dashboard");
            }}
            className={`text-body-sm flex items-center gap-2 rounded-xl px-3 py-2 text-start font-semibold transition-colors ${
              role === "seller" ? "bg-light-sage/50 text-deep-green" : "text-ink hover:bg-warm-cream"
            }`}
          >
            <Store size={16} /> لوحة صاحب المشروع
          </button>
          <button
            type="button"
            onClick={() => {
              loginAsAdmin();
              setOpen(false);
              navigate("/admin");
            }}
            className={`text-body-sm flex items-center gap-2 rounded-xl px-3 py-2 text-start font-semibold transition-colors ${
              role === "admin" ? "bg-light-sage/50 text-deep-green" : "text-ink hover:bg-warm-cream"
            }`}
          >
            <ShieldCheck size={16} /> لوحة الإدارة
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-white shadow-float transition-transform active:scale-95"
      >
        {open ? <X size={16} /> : <Settings2 size={16} />}
        <span className="text-caption flex items-center gap-1.5 font-bold">
          <CurrentIcon size={13} /> {ROLE_META[role].label}
        </span>
      </button>
    </div>
  );
}
