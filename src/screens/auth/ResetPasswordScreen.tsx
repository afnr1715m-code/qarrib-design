import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import Button from "../../components/ui/Button";
import useSeo from "../../hooks/useSeo";

export default function ResetPasswordScreen() {
  useSeo({ title: "إعادة تعيين كلمة المرور", noindex: true });
  const navigate = useNavigate();
  const updatePassword = useAuthStore((s) => s.updatePassword);
  const role = useAuthStore((s) => s.role);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const canSubmit = !submitting && password.trim().length >= 6 && password === confirmPassword;

  async function handleSubmit() {
    if (!canSubmit) return;
    setError("");
    setSubmitting(true);
    try {
      await updatePassword(password);
      setDone(true);
    } catch (err) {
      console.error("Password reset failed:", err);
      const reason =
        typeof err === "object" && err !== null && "message" in err ? String((err as { message: unknown }).message) : String(err);
      const code = typeof err === "object" && err !== null && "code" in err ? String((err as { code: unknown }).code) : "";
      if (code === "same_password" || /different from the old|same.*password/i.test(reason)) {
        setError("كلمة المرور الجديدة نفس كلمة المرور الحالية. اختر كلمة مرور مختلفة.");
      } else if (code === "weak_password" || /password should|weak/i.test(reason)) {
        setError("كلمة المرور ضعيفة. استخدم ٦ أحرف أو أرقام على الأقل.");
      } else if (/session|expired|invalid.*(jwt|token)|not authenticated/i.test(reason)) {
        setError("انتهت صلاحية رابط إعادة التعيين أو استُخدم من قبل. اطلب رابطًا جديدًا من صفحة الدخول.");
      } else if (/rate limit|too many|security purposes/i.test(reason)) {
        setError("طلبات كثيرة خلال وقت قصير. انتظر دقيقة ثم حاول مرة أخرى.");
      } else if (/failed to fetch|network|load failed/i.test(reason)) {
        setError("تعذّر الاتصال بالخادم. تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى.");
      } else {
        setError("حدث خطأ أثناء تحديث كلمة المرور. جرّب فتح رابط إعادة التعيين من جديد.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-16 text-center md:px-8">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
          <KeyRound size={26} />
        </span>
        <h1 className="text-h1 text-ink">تم تحديث كلمة المرور</h1>
        <p className="text-body-sm text-ink-muted">يمكنك الآن الدخول بكلمة المرور الجديدة.</p>
        <Button
          variant="primary"
          size="lg"
          onClick={() => navigate(role === "admin" ? "/admin" : role === "seller" ? "/dashboard" : "/account")}
        >
          متابعة
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-6 px-4 py-10 md:px-8">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
        <KeyRound size={26} />
      </span>
      <div className="text-center">
        <h1 className="text-h1 text-ink">كلمة مرور جديدة</h1>
        <p className="text-body-sm mt-1 text-ink-muted">اختر كلمة مرور جديدة لحسابك.</p>
      </div>
      <div className="flex w-full flex-col gap-4">
        <label className="block">
          <span className="text-body-sm font-semibold text-ink">كلمة المرور الجديدة</span>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            dir="ltr"
            type="password"
            placeholder="••••••••"
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
          />
          <p className="text-caption mt-1 text-ink-muted">6 أحرف على الأقل.</p>
        </label>
        <label className="block">
          <span className="text-body-sm font-semibold text-ink">تأكيد كلمة المرور</span>
          <input
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            dir="ltr"
            type="password"
            placeholder="••••••••"
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
          />
          {confirmPassword && password !== confirmPassword && (
            <p className="text-caption mt-1 text-terracotta">كلمتا المرور غير متطابقتين.</p>
          )}
        </label>
        {error && <p className="text-caption text-terracotta">{error}</p>}
        <Button variant="primary" size="lg" fullWidth disabled={!canSubmit} onClick={handleSubmit}>
          {submitting ? "جارٍ الحفظ..." : "حفظ كلمة المرور"}
        </Button>
      </div>
    </div>
  );
}
