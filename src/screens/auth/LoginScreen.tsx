import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Store, ShieldCheck, Heart } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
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
  const signIn = useAuthStore((s) => s.signIn);
  const loginAsCustomer = useAuthStore((s) => s.loginAsCustomer);
  const findOrCreateByPhone = useCustomersStore((s) => s.findOrCreateByPhone);

  const [role, setRole] = useState<Role>(showAdminTab ? "admin" : "customer");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const Icon = ROLE_ICON[role];

  async function handleSubmit() {
    setError("");
    if (role === "customer") {
      const customerId = findOrCreateByPhone(name, phone);
      loginAsCustomer(customerId);
      navigate("/account");
      return;
    }
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      navigate(role === "admin" ? "/admin" : "/dashboard");
    } catch {
      setError("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
    } finally {
      setSubmitting(false);
    }
  }

  const canSubmit =
    !submitting &&
    (role === "customer" ? name.trim() && phone.trim() : email.trim() && password.trim());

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
        {role === "customer" && (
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
        {role !== "customer" && (
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">البريد الإلكتروني</span>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              dir="ltr"
              type="email"
              placeholder="example@email.com"
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
            />
          </label>
        )}
        {role !== "customer" && (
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
        )}
        {error && <p className="text-caption text-terracotta">{error}</p>}
        {role === "seller" && (
          <p className="text-caption text-ink-muted">
            ما عندك حساب؟ <Link to="/join" className="font-semibold text-deep-green">سجّلي مشروعك</Link>
          </p>
        )}

        <Button variant="primary" size="lg" fullWidth disabled={!canSubmit} onClick={handleSubmit}>
          {submitting ? "جارٍ الدخول..." : "دخول"}
        </Button>
      </div>
    </div>
  );
}
