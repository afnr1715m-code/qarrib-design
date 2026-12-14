import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Store, ShieldCheck, Heart, Mail } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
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
  const requestCustomerLoginLink = useAuthStore((s) => s.requestCustomerLoginLink);

  const [role, setRole] = useState<Role>(showAdminTab ? "admin" : "customer");
  const [name, setName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [linkSent, setLinkSent] = useState(false);

  const Icon = ROLE_ICON[role];

  async function handleSubmit() {
    setError("");
    setSubmitting(true);
    if (role === "customer") {
      try {
        await requestCustomerLoginLink(customerEmail.trim(), name.trim());
        setLinkSent(true);
      } catch {
        setError("حدث خطأ أثناء إرسال رابط الدخول، تأكدي من البريد الإلكتروني وحاولي مرة ثانية.");
      } finally {
        setSubmitting(false);
      }
      return;
    }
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
    !submitting && (role === "customer" ? name.trim() && customerEmail.trim() : email.trim() && password.trim());

  if (role === "customer" && linkSent) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-16 text-center md:px-8">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
          <Mail size={26} />
        </span>
        <h1 className="text-h1 text-ink">تحقق من بريدك</h1>
        <p className="text-body-sm text-ink-muted">
          أرسلنا رابط دخول إلى <span className="font-semibold text-ink">{customerEmail}</span>. افتحي بريدك واضغطي
          الرابط لتسجيل الدخول.
        </p>
      </div>
    );
  }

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
            <span className="text-body-sm font-semibold text-ink">البريد الإلكتروني</span>
            <input
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              dir="ltr"
              type="email"
              placeholder="example@email.com"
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
          {submitting ? "جارِ الإرسال..." : role === "customer" ? "إرسال رابط الدخول" : "دخول"}
        </Button>
      </div>
    </div>
  );
}
