import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Phone, ShieldCheck } from "lucide-react";
import { useAuthStore, DEMO_OTP_CODE } from "../../store/authStore";
import ScreenHeader from "../../components/nav/ScreenHeader";
import StackScreen from "../../components/layout/StackScreen";
import Button from "../../components/ui/Button";

type Step = "phone" | "otp";

export default function LoginScreen() {
  const navigate = useNavigate();
  const requestOtp = useAuthStore((s) => s.requestOtp);
  const verifyOtp = useAuthStore((s) => s.verifyOtp);

  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);

  function handleSendOtp() {
    if (phone.trim().length < 9) return;
    requestOtp(phone.trim());
    setStep("otp");
  }

  function handleVerify() {
    const ok = verifyOtp(code.trim());
    if (!ok) {
      setError(true);
      return;
    }
    navigate("/account", { replace: true });
  }

  return (
    <StackScreen header={<ScreenHeader title="تسجيل الدخول" onBack={step === "otp" ? () => setStep("phone") : undefined} />}>
      <div className="flex flex-col gap-5 px-5 py-6">
        {step === "phone" ? (
          <>
            <div className="flex flex-col items-center gap-2 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
                <Phone size={26} />
              </span>
              <p className="text-h2 text-ink">أدخلي رقم جوالك</p>
              <p className="text-body-sm text-ink-muted">سنرسل لك رمز تحقق لتأكيد حسابك.</p>
            </div>

            <label className="block">
              <span className="text-body-sm font-semibold text-ink">رقم الجوال</span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                dir="ltr"
                placeholder="05xxxxxxxx"
                inputMode="tel"
                className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-ink outline-none focus:border-primary-green"
              />
            </label>

            <Button variant="primary" size="lg" fullWidth disabled={phone.trim().length < 9} onClick={handleSendOtp}>
              إرسال رمز التحقق
            </Button>
          </>
        ) : (
          <>
            <div className="flex flex-col items-center gap-2 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
                <ShieldCheck size={26} />
              </span>
              <p className="text-h2 text-ink">أدخلي رمز التحقق</p>
              <p className="text-body-sm text-ink-muted" dir="ltr">
                تم إرسال رمز إلى {phone}
              </p>
              <p className="text-caption text-ink-muted">(للتجربة: الرمز هو {DEMO_OTP_CODE})</p>
            </div>

            <input
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setError(false);
              }}
              dir="ltr"
              maxLength={4}
              inputMode="numeric"
              placeholder="● ● ● ●"
              className="text-h1 w-full rounded-xl border border-line bg-white px-3.5 py-3 text-center tracking-[0.5em] text-ink outline-none focus:border-primary-green"
            />
            {error && <p className="text-caption text-center text-terracotta">رمز التحقق غير صحيح.</p>}

            <Button variant="primary" size="lg" fullWidth disabled={code.trim().length < 4} onClick={handleVerify}>
              تأكيد
            </Button>
          </>
        )}
      </div>
    </StackScreen>
  );
}
