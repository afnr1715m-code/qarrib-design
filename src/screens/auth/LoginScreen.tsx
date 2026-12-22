import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Store, ShieldCheck, Heart, Mail, ArrowRight } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import PillTabs from "../../components/ui/PillTabs";
import Button from "../../components/ui/Button";
import BackLink from "../../components/ui/BackLink";
import useSeo from "../../hooks/useSeo";

type Role = "customer" | "seller" | "admin";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** A specific Arabic message for a malformed email, or "" when it looks fine. */
function emailProblem(raw: string): string {
  const value = raw.trim();
  if (!value) return "";
  if (!value.includes("@")) return "البريد الإلكتروني ناقص علامة @ — مثال: name@gmail.com";
  if (/\s/.test(value)) return "البريد الإلكتروني فيه مسافة، احذفها.";
  if (!EMAIL_PATTERN.test(value)) return "البريد الإلكتروني غير مكتمل — مثال: name@gmail.com";
  return "";
}

/** Turns a Supabase auth error into a clear Arabic message. */
function authErrorMessage(err: unknown, fallback: string): string {
  const reason =
    typeof err === "object" && err !== null && "message" in err ? String((err as { message: unknown }).message) : String(err);
  if (/rate limit|too many|security purposes/i.test(reason)) return "طلبات كثيرة خلال وقت قصير. انتظر دقيقة ثم حاول مرة أخرى.";
  if (/failed to fetch|network|load failed/i.test(reason)) return "تعذّر الاتصال بالخادم. تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى.";
  if (/invalid.*email|email.*invalid|unable to validate email/i.test(reason)) return "البريد الإلكتروني غير صحيح. تأكد من كتابته بالشكل الصحيح.";
  return fallback;
}

const ROLE_ICON = { customer: Heart, seller: Store, admin: ShieldCheck } as const;

export default function LoginScreen() {
  useSeo({ title: "تسجيل الدخول", noindex: true });
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const showAdminTab = searchParams.get("staff") === "1";
  const signIn = useAuthStore((s) => s.signIn);
  const signUpCustomer = useAuthStore((s) => s.signUpCustomer);
  const requestPasswordReset = useAuthStore((s) => s.requestPasswordReset);

  const [role, setRole] = useState<Role>(showAdminTab ? "admin" : "customer");
  // /login?mode=signup opens straight on customer sign-up (the header's "عميل جديد" icon).
  const modeParam = searchParams.get("mode") === "signup" ? "signup" : "signin";
  const [customerMode, setCustomerMode] = useState<"signin" | "signup">(modeParam);
  const [seenModeParam, setSeenModeParam] = useState(modeParam);
  if (modeParam !== seenModeParam) {
    setSeenModeParam(modeParam);
    setCustomerMode(modeParam);
    setRole("customer");
  }
  const [forgotMode, setForgotMode] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmSent, setConfirmSent] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const Icon = ROLE_ICON[role];
  const isCustomerSignup = role === "customer" && customerMode === "signup";

  async function handleForgotSubmit() {
    if (!email.trim() || submitting) return;
    const problem = emailProblem(email);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await requestPasswordReset(email.trim());
      setResetSent(true);
    } catch (err) {
      setError(authErrorMessage(err, "حدث خطأ أثناء إرسال رابط إعادة التعيين، حاول مرة أخرى."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit() {
    const problem = emailProblem(email);
    if (problem) {
      setError(problem);
      return;
    }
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
        setError("هذا البريد الإلكتروني مسجّل من قبل. جرّب تسجيل الدخول بدل إنشاء حساب جديد.");
      } else {
        setError(
          /invalid login credentials/i.test(reason)
            ? "البريد الإلكتروني أو كلمة المرور غير صحيحة."
            : /email not confirmed/i.test(reason)
              ? "لم يتم تأكيد بريدك الإلكتروني بعد. افتح رسالة التأكيد في بريدك ثم سجّل الدخول."
              : authErrorMessage(err, isCustomerSignup ? "حدث خطأ أثناء إنشاء الحساب، حاول مرة أخرى." : "البريد الإلكتروني أو كلمة المرور غير صحيحة.")
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  const canSubmit =
    !submitting && email.trim() && password.trim() && (!isCustomerSignup || (name.trim() && password.trim().length >= 6));

  if (forgotMode && resetSent) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-16 text-center md:px-8">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
          <Mail size={26} />
        </span>
        <h1 className="text-h1 text-ink">تحقّق من بريدك</h1>
        <p className="text-body-sm text-ink-muted">
          أرسلنا رابط إعادة تعيين كلمة المرور إلى <span className="font-semibold text-ink" dir="ltr">{email.trim()}</span>.
          افتح الرسالة واضغط الرابط لاختيار كلمة مرور جديدة.
        </p>
        <Button
          variant="outline"
          size="lg"
          onClick={() => {
            setForgotMode(false);
            setResetSent(false);
            setPassword("");
          }}
        >
          رجوع لتسجيل الدخول
        </Button>
      </div>
    );
  }

  if (forgotMode) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-6 px-4 py-10 md:px-8">
        <button
          type="button"
          onClick={() => setForgotMode(false)}
          className="text-body-sm me-auto mb-0 flex items-center gap-1.5 font-semibold text-ink"
        >
          <ArrowRight size={18} /> رجوع
        </button>
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
          <Mail size={26} />
        </span>
        <div className="text-center">
          <h1 className="text-h1 text-ink">استعادة كلمة المرور</h1>
          <p className="text-body-sm mt-1 text-ink-muted">اكتب بريدك الإلكتروني وسنرسل لك رابطًا لاختيار كلمة مرور جديدة.</p>
        </div>
        <div className="flex w-full flex-col gap-4">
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
          {error && <p className="text-caption text-terracotta">{error}</p>}
          <Button variant="primary" size="lg" fullWidth disabled={!email.trim() || submitting} onClick={handleForgotSubmit}>
            {submitting ? "جارٍ الإرسال..." : "إرسال رابط إعادة التعيين"}
          </Button>
        </div>
      </div>
    );
  }

  if (isCustomerSignup && confirmSent) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-16 text-center md:px-8">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
          <Mail size={26} />
        </span>
        <h1 className="text-h1 text-ink">أكّد بريدك الإلكتروني</h1>
        <p className="text-body-sm text-ink-muted">
          أرسلنا رسالة تأكيد إلى <span className="font-semibold text-ink" dir="ltr">{email.trim()}</span>. افتح
          الرسالة واضغط رابط التأكيد، ثم سجّل دخولك بكلمة المرور. تحتاج ذلك مرة واحدة فقط.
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
        {searchParams.get("confirmed") === "1" && (
          <p role="status" className="text-caption mb-3 rounded-xl bg-light-sage/40 px-3 py-2 font-semibold text-deep-green">
            تم تأكيد بريدك الإلكتروني ✓ سجّل دخولك الآن لإكمال تسجيلك.
          </p>
        )}
        {searchParams.get("email-changed") === "1" && (
          <p role="status" className="text-caption mb-3 rounded-xl bg-light-sage/40 px-3 py-2 font-semibold text-deep-green">
            تم تأكيد بريدك الإلكتروني الجديد ✓ إذا طُلب منك، سجّل الدخول بالبريد الجديد.
          </p>
        )}
        <h1 className="text-h1 text-ink">{isCustomerSignup ? "إنشاء حساب" : "تسجيل الدخول"}</h1>
        <p className="text-body-sm mt-1 text-ink-muted">
          {role === "customer"
            ? "أنشئ حسابًا مجانيًا لحفظ المشاريع والمنتجات المفضّلة وتقييمها. الحساب غير مطلوب للتصفح أو التواصل مع أصحاب المشاريع."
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
        {!isCustomerSignup && (
          <button
            type="button"
            onClick={() => {
              setForgotMode(true);
              setError("");
            }}
            className="text-caption -mt-2 self-start font-semibold text-deep-green"
          >
            نسيت كلمة المرور؟
          </button>
        )}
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
            ما عندك حساب؟ <Link to="/join" className="font-semibold text-deep-green">سجّل مشروعك</Link>
          </p>
        )}

        {isCustomerSignup && (
          <p className="text-caption text-ink-muted">
            بإنشاء الحساب، أنت توافق على{" "}
            <Link to="/terms" target="_blank" className="font-semibold text-deep-green underline">
              الشروط والأحكام
            </Link>{" "}
            و
            <Link to="/privacy" target="_blank" className="font-semibold text-deep-green underline">
              سياسة الخصوصية
            </Link>
            .
          </p>
        )}
        <Button variant="primary" size="lg" fullWidth disabled={!canSubmit} onClick={handleSubmit}>
          {submitting ? "جارٍ الإرسال..." : isCustomerSignup ? "إنشاء الحساب" : "دخول"}
        </Button>
      </div>
    </div>
  );
}
