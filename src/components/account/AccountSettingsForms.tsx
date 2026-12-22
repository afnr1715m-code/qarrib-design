import { useState } from "react";
import { Eye, EyeOff, KeyRound, Mail } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import Button from "../ui/Button";

const MIN_PASSWORD_LENGTH = 6;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INPUT =
  "text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green";

function errorMessage(err: unknown): string {
  console.error("Account settings error:", err);
  const reason =
    typeof err === "object" && err !== null && "message" in err ? String((err as { message: unknown }).message) : String(err);
  if (reason === "wrong_current_password") return "كلمة المرور الحالية غير صحيحة.";
  if (/not authorized|error sending|sending .*email|smtp|email.*(provider|service)/i.test(reason)) {
    return "تعذّر إرسال رسالة التأكيد إلى البريد الجديد حاليًا. حاول لاحقًا، أو تواصل معنا إذا تكرر ذلك.";
  }
  if (/same.*password|different from the old/i.test(reason)) return "كلمة المرور الجديدة نفس الحالية، اختر كلمة مختلفة.";
  if (/already.*(registered|exists)|email.*taken/i.test(reason)) return "هذا البريد مستخدم في حساب آخر.";
  if (/rate limit|too many|security purposes/i.test(reason)) return "طلبات كثيرة خلال وقت قصير. انتظر دقيقة ثم حاول مرة أخرى.";
  if (/failed to fetch|network|load failed/i.test(reason)) return "تعذّر الاتصال بالخادم. تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى.";
  if (/password/i.test(reason)) return `كلمة المرور غير مقبولة. استخدم ${MIN_PASSWORD_LENGTH} أحرف أو أرقام على الأقل.`;
  return "حدث خطأ، حاول مرة أخرى.";
}

function PasswordInput({
  value,
  onChange,
  autoComplete,
  id,
}: {
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
  id: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        type={show ? "text" : "password"}
        dir="ltr"
        autoComplete={autoComplete}
        className={`${INPUT} pl-11`}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
        className="absolute inset-y-0 mt-1.5 flex items-center px-3.5 text-ink-muted end-0"
      >
        {show ? <Eye size={17} /> : <EyeOff size={17} />}
      </button>
    </div>
  );
}

function ChangePasswordCard() {
  const changePassword = useAuthStore((s) => s.changePassword);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const tooShort = next.length > 0 && next.length < MIN_PASSWORD_LENGTH;
  const mismatch = confirm.length > 0 && confirm !== next;
  const canSave = current && next.length >= MIN_PASSWORD_LENGTH && confirm === next && !saving;

  async function handleSave() {
    if (!canSave) return;
    setSaving(true);
    setError("");
    setDone(false);
    try {
      await changePassword(current, next);
      setCurrent("");
      setNext("");
      setConfirm("");
      setDone(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 md:p-5">
      <p className="text-body flex items-center gap-2 font-semibold text-ink">
        <KeyRound size={17} className="text-deep-green" /> تغيير كلمة المرور
      </p>
      <label className="block" htmlFor="pw-current">
        <span className="text-body-sm font-semibold text-ink">كلمة المرور الحالية</span>
        <PasswordInput id="pw-current" value={current} onChange={setCurrent} autoComplete="current-password" />
      </label>
      <label className="block" htmlFor="pw-new">
        <span className="text-body-sm font-semibold text-ink">كلمة المرور الجديدة</span>
        <PasswordInput id="pw-new" value={next} onChange={setNext} autoComplete="new-password" />
        <span className={`text-caption mt-1 block ${tooShort ? "text-terracotta" : "text-ink-muted"}`}>
          {MIN_PASSWORD_LENGTH} أحرف أو أرقام على الأقل.
        </span>
      </label>
      <label className="block" htmlFor="pw-confirm">
        <span className="text-body-sm font-semibold text-ink">تأكيد كلمة المرور الجديدة</span>
        <PasswordInput id="pw-confirm" value={confirm} onChange={setConfirm} autoComplete="new-password" />
        {mismatch && <span className="text-caption mt-1 block text-terracotta">كلمتا المرور غير متطابقتين.</span>}
      </label>
      {error && (
        <p role="alert" className="text-caption font-semibold text-terracotta">
          {error}
        </p>
      )}
      {done && (
        <p role="status" className="text-caption rounded-xl bg-light-sage/40 px-3 py-2 font-semibold text-deep-green">
          تم تغيير كلمة المرور ✓ استخدمها في المرة القادمة لتسجيل الدخول.
        </p>
      )}
      <Button variant="primary" disabled={!canSave} onClick={handleSave} className="sm:w-fit">
        {saving ? "جارٍ الحفظ..." : "حفظ كلمة المرور"}
      </Button>
    </div>
  );
}

function ChangeEmailCard() {
  const changeEmail = useAuthStore((s) => s.changeEmail);
  const currentEmail = useAuthStore((s) => s.profile?.email) ?? "";
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");

  const trimmed = newEmail.trim();
  const invalid = trimmed.length > 0 && !EMAIL_PATTERN.test(trimmed);
  const same = trimmed.length > 0 && trimmed.toLowerCase() === currentEmail.toLowerCase();
  const canSave = trimmed && !invalid && !same && password && !saving;

  async function handleSave() {
    if (!canSave) return;
    setSaving(true);
    setError("");
    setSentTo("");
    try {
      await changeEmail(trimmed, password);
      setSentTo(trimmed);
      setNewEmail("");
      setPassword("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 md:p-5">
      <p className="text-body flex items-center gap-2 font-semibold text-ink">
        <Mail size={17} className="text-deep-green" /> تغيير البريد الإلكتروني
      </p>
      {currentEmail && (
        <p className="text-body-sm text-ink-muted">
          بريدك الحالي: <span dir="ltr" className="font-semibold text-ink">{currentEmail}</span>
        </p>
      )}
      <label className="block" htmlFor="email-new">
        <span className="text-body-sm font-semibold text-ink">البريد الإلكتروني الجديد</span>
        <input
          id="email-new"
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          type="email"
          inputMode="email"
          dir="ltr"
          autoComplete="email"
          placeholder="name@gmail.com"
          className={INPUT}
        />
        {invalid && <span className="text-caption mt-1 block text-terracotta">البريد الإلكتروني غير صحيح، مثال: name@gmail.com</span>}
        {same && <span className="text-caption mt-1 block text-terracotta">هذا هو بريدك الحالي.</span>}
      </label>
      <label className="block" htmlFor="email-password">
        <span className="text-body-sm font-semibold text-ink">كلمة المرور الحالية (للتأكيد)</span>
        <PasswordInput id="email-password" value={password} onChange={setPassword} autoComplete="current-password" />
      </label>
      {error && (
        <p role="alert" className="text-caption font-semibold text-terracotta">
          {error}
        </p>
      )}
      {sentTo && (
        <p role="status" className="text-caption rounded-xl bg-light-sage/40 px-3 py-2 font-semibold text-deep-green">
          أرسلنا رابط تأكيد إلى <span dir="ltr">{sentTo}</span>. افتح الرسالة واضغط الرابط ليتم تغيير بريدك (وقد تصلك رسالة
          تأكيد على بريدك الحالي أيضًا). حتى ذلك الحين يبقى بريدك الحالي كما هو.
        </p>
      )}
      <Button variant="primary" disabled={!canSave} onClick={handleSave} className="sm:w-fit">
        {saving ? "جارٍ الإرسال..." : "تغيير البريد"}
      </Button>
    </div>
  );
}

/** Password + email change, shared by the customer and seller settings pages. */
export default function AccountSettingsForms() {
  return (
    <div className="grid items-start gap-4 md:grid-cols-2">
      <ChangePasswordCard />
      <ChangeEmailCard />
    </div>
  );
}
