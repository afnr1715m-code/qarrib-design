import { useState } from "react";
import { ChevronDown } from "lucide-react";
import BackLink from "../../components/ui/BackLink";
import useSeo from "../../hooks/useSeo";

const FAQS = [
  {
    q: "هل أحتاج إنشاء حساب للتصفح أو الشراء؟",
    a: "لا، يمكنك تصفح جميع المشاريع والمنتجات والتواصل مع أصحابها عبر واتساب دون إنشاء أي حساب.",
  },
  {
    q: "كيف أتم عملية الشراء؟",
    a: "تتواصل مباشرة مع صاحب المشروع عبر واتساب من صفحة المنتج أو المتجر، وتتفقان على تفاصيل الطلب والدفع والتوصيل بينكما مباشرة.",
  },
  {
    q: "هل قَرِّب مسؤولة عن جودة المنتجات أو التوصيل؟",
    a: "قَرِّب منصة عرض وربط فقط، ولا تتدخل في عملية البيع أو الدفع أو التوصيل — هذه الأمور تتم مباشرة بين العميل وصاحب المشروع.",
  },
  {
    q: "كيف أنشئ متجري الخاص على قَرِّب؟",
    a: "اضغط على «انضم بمشروعك» وأكمل خطوات التسجيل، ثم تابع حالة طلبك من لوحة التحكم بعد مراجعته من فريق قَرِّب.",
  },
  {
    q: "كم تستغرق مراجعة طلب الانضمام؟",
    a: "عادة ما تستغرق المراجعة بضعة أيام عمل، وستظهر حالة طلبك (قيد المراجعة، مقبول، يحتاج استكمال، مرفوض) في لوحة التحكم الخاصة بك.",
  },
  {
    q: "هل الانضمام لقَرِّب مجاني؟",
    a: "نعم، التسجيل وإنشاء المتجر وعرض المنتجات مجاني بالكامل في هذه المرحلة.",
  },
];

export default function FaqScreen() {
  useSeo({ title: "الأسئلة الشائعة", description: "إجابات عن أكثر الأسئلة شيوعًا حول قَرِّب: التسجيل، عرض المنتجات، والتواصل مع أصحاب المشاريع عبر واتساب." });
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:px-8">
      <BackLink />
      <h1 className="text-h1 mb-6 text-ink">الأسئلة الشائعة</h1>
      <div className="flex flex-col gap-2.5">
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
  );
}
