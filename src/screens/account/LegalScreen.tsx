import { useParams } from "react-router-dom";
import ScreenHeader from "../../components/nav/ScreenHeader";
import StackScreen from "../../components/layout/StackScreen";
import NotFoundScreen from "../NotFoundScreen";

const CONTENT: Record<"terms" | "privacy", { title: string; sections: { heading: string; body: string }[] }> = {
  terms: {
    title: "الشروط والأحكام",
    sections: [
      { heading: "استخدام التطبيق", body: "باستخدامك تطبيق قَرِّب، فإنك توافقين على الالتزام بهذه الشروط وبجميع الأنظمة المعمول بها." },
      { heading: "الطلبات والدفع", body: "يتم عرض المنتجات من متاجر مستقلة على المنصة، وتتحمل كل منصة مسؤولية دقة بيانات منتجاتها." },
      { heading: "التوصيل", body: "تختلف مواعيد التوصيل حسب نوع الطلب (محلي أو شحن لكل مناطق المملكة) وحسب كل متجر." },
      { heading: "هذا محتوى تجريبي", body: "هذا النص نموذج توضيحي ولا يمثل شروطًا قانونية فعلية." },
    ],
  },
  privacy: {
    title: "سياسة الخصوصية",
    sections: [
      { heading: "جمع البيانات", body: "نجمع فقط البيانات اللازمة لتقديم الخدمة مثل الاسم ورقم الجوال والعنوان." },
      { heading: "استخدام البيانات", body: "تُستخدم بياناتك لتجهيز وتوصيل طلباتك والتواصل معك بخصوصها فقط." },
      { heading: "حماية البيانات", body: "نلتزم بحماية بياناتك ولا نشاركها مع أي جهة خارجية دون موافقتك." },
      { heading: "هذا محتوى تجريبي", body: "هذا النص نموذج توضيحي ولا يمثل سياسة خصوصية فعلية." },
    ],
  },
};

export default function LegalScreen() {
  const { doc } = useParams<{ doc: string }>();
  const key = doc === "terms" || doc === "privacy" ? doc : null;
  if (!key) return <NotFoundScreen />;
  const content = CONTENT[key];

  return (
    <StackScreen header={<ScreenHeader title={content.title} />}>
      <div className="flex flex-col gap-5 px-5 py-4">
        {content.sections.map((s) => (
          <div key={s.heading}>
            <h2 className="text-h3 mb-1.5 text-ink">{s.heading}</h2>
            <p className="text-body-sm leading-relaxed text-ink-muted">{s.body}</p>
          </div>
        ))}
      </div>
    </StackScreen>
  );
}
