import { useState } from "react";
import { MessageCircle, Phone, Mail, ChevronDown } from "lucide-react";
import ScreenHeader from "../../components/nav/ScreenHeader";
import StackScreen from "../../components/layout/StackScreen";

const FAQS = [
  { q: "كيف أتابع حالة طلبي؟", a: "من تبويب «طلباتي» اختاري الطلب ثم اضغطي «تتبع الطلب» لمشاهدة مراحل التجهيز والتوصيل لحظة بلحظة." },
  { q: "هل يمكنني إلغاء الطلب؟", a: "يمكنك التواصل مع فريق الدعم مباشرة بعد إرسال الطلب وقبل أن يبدأ المتجر بتجهيزه." },
  { q: "ما هي طرق الدفع المتاحة؟", a: "مدى، Apple Pay، البطاقات الائتمانية، والدفع عند الاستلام — حسب خيارات كل متجر." },
  { q: "كم تستغرق مدة التوصيل؟", a: "تختلف حسب المتجر ونوع الشحن (محلي أو لكل مناطق المملكة)، وتظهر المدة المتوقعة في صفحة المنتج." },
];

export default function HelpScreen() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <StackScreen header={<ScreenHeader title="المساعدة والدعم" />}>
      <div className="flex flex-col gap-5 px-5 py-4">
        <div className="grid grid-cols-3 gap-2.5">
          <a href="tel:+966920000000" className="flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-white py-4">
            <Phone size={18} className="text-deep-green" />
            <span className="text-caption font-semibold text-ink">اتصال</span>
          </a>
          <a href="mailto:support@qarrib.sa" className="flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-white py-4">
            <Mail size={18} className="text-deep-green" />
            <span className="text-caption font-semibold text-ink">إيميل</span>
          </a>
          <button type="button" className="flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-white py-4">
            <MessageCircle size={18} className="text-deep-green" />
            <span className="text-caption font-semibold text-ink">محادثة</span>
          </button>
        </div>

        <div>
          <h2 className="text-h3 mb-2.5 text-ink">الأسئلة الشائعة</h2>
          <div className="flex flex-col gap-2">
            {FAQS.map((item, idx) => {
              const open = openIndex === idx;
              return (
                <div key={item.q} className="rounded-2xl border border-line bg-white p-4">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-3 text-start"
                  >
                    <span className="text-body-sm font-semibold text-ink">{item.q}</span>
                    <ChevronDown size={16} className={`shrink-0 text-ink-muted transition-transform ${open ? "rotate-180" : ""}`} />
                  </button>
                  {open && <p className="text-body-sm mt-2.5 text-ink-muted">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </StackScreen>
  );
}
