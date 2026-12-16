import { useState } from "react";
import Button from "../../components/ui/Button";
import { toWesternDigits } from "../../lib/phone";

export default function AdminSettings() {
  const [platformName, setPlatformName] = useState("قَرِّب");
  const [supportEmail, setSupportEmail] = useState("support@qarrib.sa");
  const [supportPhone, setSupportPhone] = useState("0920000000");
  const [autoApprove, setAutoApprove] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-h1 mb-5 text-ink">إعدادات المنصة</h1>

      <div className="flex flex-col gap-4">
        <label className="block">
          <span className="text-body-sm font-semibold text-ink">اسم المنصة</span>
          <input
            value={platformName}
            onChange={(e) => setPlatformName(e.target.value)}
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
          />
        </label>
        <label className="block">
          <span className="text-body-sm font-semibold text-ink">البريد الإلكتروني للدعم</span>
          <input
            value={supportEmail}
            onChange={(e) => setSupportEmail(e.target.value)}
            dir="ltr"
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
          />
        </label>
        <label className="block">
          <span className="text-body-sm font-semibold text-ink">رقم هاتف الدعم</span>
          <input
            value={supportPhone}
            onChange={(e) => setSupportPhone(toWesternDigits(e.target.value))}
            dir="ltr"
            type="tel"
            inputMode="tel"
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
          />
        </label>

        <button
          type="button"
          onClick={() => setAutoApprove((v) => !v)}
          className="flex items-center justify-between rounded-2xl border border-line bg-white p-4 text-start"
        >
          <span>
            <span className="text-body-sm block font-semibold text-ink">الموافقة التلقائية على التسجيل</span>
            <span className="text-caption block text-ink-muted">معطّلة افتراضيًا — كل مشروع يحتاج مراجعة يدوية حاليًا.</span>
          </span>
          <span className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${autoApprove ? "bg-deep-green" : "bg-warm-beige"}`}>
            <span className={`h-5 w-5 rounded-full bg-white shadow-card transition-transform ${autoApprove ? "-translate-x-5" : ""}`} />
          </span>
        </button>

        <Button variant="primary" size="lg" onClick={handleSave}>
          {saved ? "تم الحفظ ✓" : "حفظ الإعدادات"}
        </Button>
      </div>
    </div>
  );
}
