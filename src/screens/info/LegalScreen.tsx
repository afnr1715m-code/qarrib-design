import { Info } from "lucide-react";
import { Link } from "react-router-dom";
import BackLink from "../../components/ui/BackLink";
import useSeo from "../../hooks/useSeo";
import { arDate } from "../../lib/numerals";

interface LegalDoc {
  title: string;
  /** ISO date of the approved version ("2027-01-15"). Leave null until the
   * final text is approved — the page then says the date is pending. */
  lastUpdated: string | null;
  /** Keep true until the final legal text replaces the placeholder sections. */
  isDraft: boolean;
  sections: { heading: string; body: string }[];
}

// To publish the final text: replace `sections`, set `lastUpdated`, and set
// `isDraft: false`. Nothing else on the page needs to change.
const CONTENT: Record<"terms" | "privacy", LegalDoc> = {
  terms: {
    title: "الشروط والأحكام",
    lastUpdated: null,
    isDraft: true,
    sections: [
      {
        heading: "طبيعة المنصة",
        body: "قَرِّب منصة إلكترونية تعرض مشاريع الأسر المنتجة وأصحاب الأعمال المنزلية في المملكة العربية السعودية، وتتيح للزوار اكتشاف المنتجات والتواصل المباشر مع أصحاب المشاريع عبر واتساب.",
      },
      {
        heading: "دور قَرِّب",
        body: "قَرِّب لا تبيع المنتجات ولا تتدخل في عمليات الاتفاق أو الدفع أو التوصيل بين العميل وصاحب المشروع — كل ذلك يتم مباشرة وخارج المنصة، وتتحمل كل من الأطراف مسؤولية التعامل الذي يتم بينهما.",
      },
      {
        heading: "مسؤولية أصحاب المشاريع",
        body: "يتحمل صاحب المشروع كامل المسؤولية عن دقة بيانات متجره ومنتجاته، وعن جودة المنتج أو الخدمة المقدَّمة للعميل.",
      },
      {
        heading: "هذا محتوى تجريبي",
        body: "هذا النص نموذج توضيحي ضمن نسخة تجريبية من المنصة، ولا يمثل شروطًا قانونية فعلية نافذة.",
      },
    ],
  },
  privacy: {
    title: "سياسة الخصوصية",
    lastUpdated: null,
    isDraft: true,
    sections: [
      {
        heading: "جمع البيانات",
        body: "نجمع من أصحاب المشاريع البيانات اللازمة لإنشاء وتفعيل متاجرهم، مثل الاسم ورقم الجوال والبريد الإلكتروني وبيانات المشروع. لا نطلب من الزوار إنشاء حساب لتصفح المنصة.",
      },
      {
        heading: "استخدام البيانات",
        body: "تُستخدم بيانات صاحب المشروع لإدارة متجره على المنصة والتواصل معه بخصوص حالة التسجيل والمراجعة فقط.",
      },
      {
        heading: "التواصل بين الطرفين",
        body: "عند تواصل العميل مع صاحب المشروع عبر واتساب، تتم هذه المحادثة مباشرة بينهما خارج أنظمة قَرِّب ولا تطّلع عليها المنصة.",
      },
      {
        heading: "هذا محتوى تجريبي",
        body: "هذا النص نموذج توضيحي ضمن نسخة تجريبية من المنصة، ولا يمثل سياسة خصوصية فعلية نافذة.",
      },
    ],
  },
};

export default function LegalScreen({ doc }: { doc: "terms" | "privacy" }) {
  const content = CONTENT[doc];
  const other = doc === "terms" ? { to: "/privacy", label: "سياسة الخصوصية" } : { to: "/terms", label: "الشروط والأحكام" };
  useSeo({ title: content.title, noindex: content.isDraft });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:px-8">
      <BackLink />
      <h1 className="text-h1 mb-2 text-ink">{content.title}</h1>
      <p className="text-caption mb-4 text-ink-muted">
        آخر تحديث: {content.lastUpdated ? arDate(content.lastUpdated) : "يُحدَّد عند اعتماد النص النهائي"}
      </p>
      {content.isDraft && (
        <p role="note" className="text-body-sm mb-6 flex items-start gap-2 rounded-2xl bg-terracotta-soft/30 px-4 py-3 text-ink">
          <Info size={16} className="mt-0.5 shrink-0 text-terracotta" />
          نص تجريبي: هذه الصفحة ضمن نسخة تجريبية من المنصة، وستُستبدل بالنص النهائي المعتمد قبل الإطلاق الرسمي.
        </p>
      )}
      <div className="flex flex-col gap-6">
        {content.sections.map((s) => (
          <div key={s.heading}>
            <h2 className="text-h3 mb-1.5 text-ink">{s.heading}</h2>
            <p className="text-body-sm leading-relaxed text-ink-muted">{s.body}</p>
          </div>
        ))}
      </div>
      <p className="text-body-sm mt-10 border-t border-line pt-5 text-ink-muted">
        اطّلع أيضًا على{" "}
        <Link to={other.to} className="font-semibold text-deep-green underline">
          {other.label}
        </Link>
        ، أو{" "}
        <Link to="/contact" className="font-semibold text-deep-green underline">
          تواصل معنا
        </Link>{" "}
        لأي استفسار.
      </p>
    </div>
  );
}
