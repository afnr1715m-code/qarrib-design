import { useState } from "react";
import { useParams } from "react-router-dom";
import { Store, Bike, CheckCircle2 } from "lucide-react";
import ScreenHeader from "../../components/nav/ScreenHeader";
import StackScreen from "../../components/layout/StackScreen";
import Button from "../../components/ui/Button";
import NotFoundScreen from "../NotFoundScreen";

const ROLE_COPY = {
  seller: {
    title: "انضمي كبائعة",
    icon: Store,
    intro: "اعرضي منتجاتك المنزلية أو اليدوية لآلاف العملاء عبر قَرِّب.",
    namePlaceholder: "اسم المتجر أو النشاط",
  },
  courier: {
    title: "انضمي كمندوبة توصيل",
    icon: Bike,
    intro: "وصّلي الطلبات في وقتك الحر وحققي دخلًا إضافيًا مع قَرِّب.",
    namePlaceholder: "الاسم الكامل",
  },
} as const;

export default function JoinScreen() {
  const { role } = useParams<{ role: string }>();
  const key = role === "seller" || role === "courier" ? role : null;

  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!key) return <NotFoundScreen />;
  const copy = ROLE_COPY[key];
  const Icon = copy.icon;
  const canSubmit = name.trim() && city.trim() && phone.trim().length >= 9;

  if (submitted) {
    return (
      <StackScreen header={<ScreenHeader title={copy.title} />}>
        <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
            <CheckCircle2 size={28} />
          </span>
          <p className="text-h2 text-ink">تم استلام طلبك!</p>
          <p className="text-body-sm text-ink-muted">سيتواصل معك فريق قَرِّب قريبًا لإكمال إجراءات الانضمام.</p>
        </div>
      </StackScreen>
    );
  }

  return (
    <StackScreen header={<ScreenHeader title={copy.title} />}>
      <div className="flex flex-col gap-5 px-5 py-4">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-light-sage/60 text-deep-green">
            <Icon size={26} />
          </span>
          <p className="text-body-sm text-ink-muted">{copy.intro}</p>
        </div>

        <label className="block">
          <span className="text-body-sm font-semibold text-ink">{copy.namePlaceholder}</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-ink outline-none focus:border-primary-green"
          />
        </label>

        <label className="block">
          <span className="text-body-sm font-semibold text-ink">المدينة</span>
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-ink outline-none focus:border-primary-green"
          />
        </label>

        <label className="block">
          <span className="text-body-sm font-semibold text-ink">رقم الجوال</span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            dir="ltr"
            inputMode="tel"
            placeholder="05xxxxxxxx"
            className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-ink outline-none focus:border-primary-green"
          />
        </label>

        <Button variant="primary" size="lg" fullWidth disabled={!canSubmit} onClick={() => setSubmitted(true)}>
          إرسال الطلب
        </Button>
      </div>
    </StackScreen>
  );
}
