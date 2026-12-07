import { Link } from "react-router-dom";
import { AtSign, Send } from "lucide-react";
import HorizontalLogo from "../HorizontalLogo";
import { arNum } from "../../lib/numerals";

const CURRENT_YEAR = new Date().getFullYear();

const LINK_COLUMNS = [
  {
    title: "المنصة",
    links: [
      { label: "الرئيسية", to: "/" },
      { label: "استكشف المشاريع", to: "/explore" },
      { label: "انضم بمشروعك", to: "/join" },
      { label: "تسجيل الدخول", to: "/login" },
    ],
  },
  {
    title: "الدعم",
    links: [
      { label: "الأسئلة الشائعة", to: "/faq" },
      { label: "تواصل معنا", to: "/contact" },
      { label: "الإبلاغ عن مشكلة", to: "/report" },
    ],
  },
  {
    title: "قانوني",
    links: [
      { label: "الشروط والأحكام", to: "/terms" },
      { label: "سياسة الخصوصية", to: "/privacy" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-10 md:grid-cols-5 md:px-8 md:py-14">
        <div className="col-span-2 flex flex-col gap-3 md:col-span-2">
          <HorizontalLogo />
          <p className="text-body-sm max-w-xs text-ink-muted">
            منصة سعودية تجمع الأسر المنتجة وأصحاب المشاريع المنزلية في مكان واحد، وتربطهم مباشرة بعملائهم.
          </p>
          <div className="mt-1 flex items-center gap-2">
            <a
              href="https://instagram.com/qarrib"
              target="_blank"
              rel="noreferrer"
              aria-label="إنستقرام"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-warm-beige text-deep-green"
            >
              <AtSign size={16} />
            </a>
            <a
              href="https://t.me/qarrib"
              target="_blank"
              rel="noreferrer"
              aria-label="تيليجرام"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-warm-beige text-deep-green"
            >
              <Send size={16} />
            </a>
          </div>
        </div>

        {LINK_COLUMNS.map((col) => (
          <div key={col.title} className="flex flex-col gap-2.5">
            <p className="text-body-sm font-bold text-ink">{col.title}</p>
            {col.links.map((l) => (
              <Link key={l.to} to={l.to} className="text-body-sm text-ink-muted transition-colors hover:text-deep-green">
                {l.label}
              </Link>
            ))}
          </div>
        ))}
      </div>

      <div className="border-t border-line px-4 py-4 md:px-8">
        <p className="text-caption mx-auto max-w-7xl text-ink-muted">
          © {arNum(CURRENT_YEAR)} قَرِّب — منصة عرض وربط بين العملاء وأصحاب المشاريع المنزلية، ولا تتدخل في عمليات
          البيع أو الدفع أو التوصيل بين الطرفين.
        </p>
      </div>
    </footer>
  );
}
