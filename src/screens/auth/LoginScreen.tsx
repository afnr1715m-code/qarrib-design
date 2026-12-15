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
  const signUpCustomer = useAuthStore((s) => s.signUpCustomer);

  const [role, setRole] = useState<Role>(showAdminTab ? "admin" : "customer");
  const [customerMode, setCustomerMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmSent, setConfirmSent] = useState(false);

  const Icon = ROLE_ICON[role];
  const isCustomerSignup = role === "customer" && customerMode === "signup";

  async function handleSubmit() {
    setError("");
    setSubmitting(true);
    try {
      if (isCustomerSignup) {
        const { needsEmailConfirmation } = await signUpCustomer({
          email: email.trim(),
          password,
          displayName: name.trim(),
        });
        if (needsEmailConfirmation) {
          setConfirmSent(true);
        } else {
          navigate("/account");
        }
        return;
      }
      await signIn(email.trim(), password);
      navigate(role === "admin" ? "/admin" : role === "seller" ? "/dashboard" : "/account");
    } catch (err) {
      const reason =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err !== null && "message" in err && typeof (err as { message: unknown }).message === "string"
            ? (err as { message: string }).message
            : "";
      if (isCustomerSignup && /already registered|already exists/i.test(reason)) {
        setError("هذا البريد الإلكتروني مسجّل من قبل. جرّبي تسجيل الدخول بدل إنشاء حساب جديد.");
      } else {
        setError(isCustomerSignup ? "حدث خطأ أثناء إنشاء الحساب، حاولي مرة ثانية." : "البريد الإلكتروني أو كلمة المرور غير صحيحة.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const canSubmit =
    !submitting && email.trim() && password.trim() && (!isCustomerSignup || (name.trim() && password.trim().length >= 6));

  if (isCustomerSignup && confirmSent) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-16 text-center md:px-8">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
          <Mail size={26} />
        </span>
        <h1 className="text-h1 text-ink">أكّدي بريدك الإلكتروني</h1>
        <p className="text-body-sm text-ink-muted">
          أرسلنا رسالة تأكيد إلى <span className="font-semibold text-ink" dir="ltr">{email.trim()}</span>. افتحي
          الرسالة واضغطي رابط التأكيد، ثم سجّلي دخولك بكلمة المرور — مرة وحدة بس، وبعدها دخولك فوري.
        </p>
        <Button
          variant="primary"
          size="lg"
          onClick={() => {
            setConfirmSent(false);
            setCustomerMode("signin");
            setPassword("");
          }}
        >
          تسجيل الدخول
        </Button>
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
        <h1 className="text-h1 text-ink">{isCustomerSignup ? "إنشاء حساب" : "تسجيل الدخول"}</h1>
        <p className="text-body-sm mt-1 text-ink-muted">
          {role === "customer"
            ? "سجّلي حساب بسيط لحفظ المشاريع والمنتجات المفضّلة لديك وتقييمها — غير مطلوب للتصفح أو التواصل مع أصحاب المشاريع."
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
        onChange={(r) => {
          setRole(r);
          setError("");
        }}
      />

      <div className="flex w-full flex-col gap-4">
        {isCustomerSignup && (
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
          {isCustomerSignup && <p className="text-caption mt-1 text-ink-muted">6 أحرف على الأقل.</p>}
        </label>
        {error && <p className="text-caption text-terracotta">{error}</p>}

        {role === "customer" && (
          <p className="text-caption text-ink-muted">
            {customerMode === "signin" ? (
              <>
                ما عندك حساب؟{" "}
                <button
                  type="button"
                  onClick={() => {
                    setCustomerMode("signup");
                    setError("");
                  }}
                  className="font-semibold text-deep-green"
                >
                  إنشاء حساب جديد
                </button>
              </>
            ) : (
              <>
                عندك حساب؟{" "}
                <button
                  type="button"
                  onClick={() => {
                    setCustomerMode("signin");
                    setError("");
                  }}
                  className="font-semibold text-deep-green"
                >
                  تسجيل الدخول
                </button>
              </>
            )}
          </p>
        )}
        {role === "seller" && (
          <p className="text-caption text-ink-muted">
            ما عندك حساب؟ <Link to="/join" className="font-semibold text-deep-green">سجّلي مشروعك</Link>
          </p>
        )}

        <Button variant="primary" size="lg" fullWidth disabled={!canSubmit} onClick={handleSubmit}>
          {submitting ? "جارِ الإرسال..." : isCustomerSignup ? "إنشاء الحساب" : "دخول"}
        </Button>
      </div>
    </div>
  );
}
