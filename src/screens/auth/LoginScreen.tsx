import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Store, ShieldCheck, Heart } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useProjectsStore } from "../../store/projectsStore";
import { useCustomersStore } from "../../store/customersStore";
import PillTabs from "../../components/ui/PillTabs";
import Button from "../../components/ui/Button";
import BackLink from "../../components/ui/BackLink";

type Role = "customer" | "seller" | "admin";

const ROLE_ICON = { customer: Heart, seller: Store, admin: ShieldCheck } as const;

export default function LoginScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const showAdminTab = searchParams.get("staff") === "1";
  const projects = useProjectsStore((s) => s.projects);
  const loginAsSeller = useAuthStore((s) => s.loginAsSeller);
  const loginAsAdmin = useAuthStore((s) => s.loginAsAdmin);
  const loginAsCustomer = useAuthStore((s) => s.loginAsCustomer);
  const findOrCreateByPhone = useCustomersStore((s) => s.findOrCreateByPhone);

  const [role, setRole] = useState<Role>(showAdminTab ? "admin" : "customer");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const Icon = ROLE_ICON[role];

  function handleSubmit() {
    if (role === "admin") {
      loginAsAdmin();
      navigate("/admin");
      return;
    }
    if (role === "customer") {
      const customerId = findOrCreateByPhone(name, phone);
      loginAsCustomer(customerId);
      navigate("/account");
      return;
    }
    const match = projects.find((p) => p.ownerPhone.replace(/\D/g, "") === phone.replace(/\D/g, ""));
    loginAsSeller(match?.id ?? projects[0]?.id ?? "proj1");
    navigate("/dashboard");
  }

  const canSubmit = role === "admin" || (role === "customer" ? name.trim() && phone.trim() : phone.trim());

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-6 px-4 py-10 md:px-8">
      <BackLink className="me-auto mb-0" />
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
        <Icon size={26} />
      </span>
      <div className="text-center">
        <h1 className="text-h1 text-ink">تسجيل الدخول</h1>
        <p className="text-body-sm mt-1 text-ink-muted">
          {role === "customer"
            ? "سجّل حساب بسيط لحفظ المشاريع والمنتجات المفضّلة لديك — غير مطلوب للتصفح أو التواصل مع أصحاب المشاريع."
            : "دخول خاص بأصحاب المشاريع وفريق إدارة قَرِّب."}
        </p>
      </div>

      <PillTabs<Role>
        options={[
          { value: "customer", label: "عميل" },
          { value: "seller", label: "صاحب مشروع" },
          ...(showAdminTab ? [{ value: "admin" as const, label: "فريق الإدارة" }] : []),
        ]}
        value={role}
        onChange={setRole}
      />

      <div className="flex w-full flex-col gap-4">
        {role === "customer" && (
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">اسمك</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: نورة"
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
            />
          </label>
        )}
        {role !== "admin" && (
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">رقم الجوال</span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              dir="ltr"
              placeholder="05xxxxxxxx"
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
            />
          </label>
        )}
        <label className="block">
          <span className="text-body-sm font-semibold text-ink">كلمة المرور</span>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            dir="ltr"
            type="password"
            placeholder="••••••••"
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
          />
        </label>
        <p className="text-caption text-ink-muted">هذه معاينة توضيحية — أي بيانات تدخلها تعمل لتسجيل الدخول.</p>

        <Button variant="primary" size="lg" fullWidth disabled={!canSubmit} onClick={handleSubmit}>
          دخول
        </Button>
      </div>
    </div>
  );
}
