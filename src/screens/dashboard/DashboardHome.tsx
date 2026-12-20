import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Copy, Share2, Eye, ExternalLink, Clock, AlertTriangle, XCircle, Ban, MousePointerClick, Users } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useProjectsStore } from "../../store/projectsStore";
import { useProductsStore } from "../../store/productsStore";
import { arNum } from "../../lib/numerals";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import { siteUrl } from "../../hooks/useSeo";

const STATUS_SCREENS = {
  pending: {
    icon: Clock,
    title: "طلبك قيد المراجعة",
    body: "فريق قَرِّب يراجع بيانات مشروعك حاليًا. ستظهر صفحتك للزوار فور الموافقة، وتظهر حالة طلبك هنا.",
  },
  "needs-info": {
    icon: AlertTriangle,
    title: "يلزم استكمال بعض البيانات",
    body: "يحتاج فريق المراجعة معلومات إضافية عن مشروعك. تواصل مع الدعم لمعرفة التفاصيل المطلوبة.",
  },
  rejected: {
    icon: XCircle,
    title: "تم رفض طلب التسجيل",
    body: "للأسف لم تتم الموافقة على طلبك في هذه المرحلة. يمكنك التواصل مع فريق الدعم للاستفسار عن السبب.",
  },
  suspended: {
    icon: Ban,
    title: "تم إيقاف متجرك مؤقتًا",
    body: "تم إيقاف ظهور متجرك على المنصة من قبل الإدارة. تواصل مع فريق الدعم لمعرفة سبب الإيقاف.",
  },
} as const;

export default function DashboardHome() {
  const navigate = useNavigate();
  const currentProjectId = useAuthStore((s) => s.currentProjectId);
  const project = useProjectsStore((s) => s.projects.find((p) => p.id === currentProjectId));
  const allProducts = useProductsStore((s) => s.products);
  const products = useMemo(
    () => allProducts.filter((p) => p.projectId === currentProjectId),
    [allProducts, currentProjectId]
  );
  const [copied, setCopied] = useState(false);

  if (!project) return null;

  if (project.status !== "accepted") {
    const meta = STATUS_SCREENS[project.status];
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
        <EmptyState icon={<meta.icon size={26} />} title={meta.title} body={meta.body} />
        {project.statusNote && (
          <div className="max-w-xs rounded-2xl border border-line bg-white p-4 text-center">
            <p className="text-caption mb-1 font-semibold text-ink">ملاحظة من فريق قَرِّب:</p>
            <p className="text-body-sm text-ink-muted">{project.statusNote}</p>
          </div>
        )}
      </div>
    );
  }

  const shopUrl = `${siteUrl()}/shop/${project.slug}`;
  const topProducts = [...products].sort((a, b) => b.viewCount - a.viewCount).slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-h1 text-ink">أهلًا، {project.ownerName.split(" ")[0]} 👋</h1>
        <p className="text-body-sm text-ink-muted">هذا ملخص أداء متجرك على قَرِّب.</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {[
          { icon: Users, label: "زيارات متجرك", value: project.stats.visits },
          { icon: MousePointerClick, label: "تواصل عبر واتساب", value: project.stats.whatsappClicks },
        ].map((stat) => (
          <div key={stat.label} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-warm-beige text-deep-green">
              <stat.icon size={17} />
            </span>
            <div>
              <p className="text-h2 text-ink">{stat.value.toLocaleString("ar-SA")}</p>
              <p className="text-caption text-ink-muted">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-line bg-white p-4">
        <p className="text-body-sm mb-2 font-semibold text-ink">رابط متجرك</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="flex-1 truncate rounded-xl bg-warm-cream px-3.5 py-2.5 text-body-sm text-ink-muted" dir="ltr">
            {shopUrl}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={<Copy size={14} />}
              onClick={() => {
                navigator.clipboard?.writeText(shopUrl);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1500);
              }}
            >
              {copied ? "تم النسخ ✓" : "نسخ"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<Share2 size={14} />}
              onClick={() => navigator.share?.({ url: shopUrl, title: project.name }).catch(() => {})}
            >
              مشاركة
            </Button>
            <Button variant="primary" size="sm" icon={<ExternalLink size={14} />} onClick={() => navigate(`/shop/${project.slug}`)}>
              معاينة
            </Button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-4">
        <p className="text-body-sm mb-3 font-semibold text-ink">المنتجات الأكثر مشاهدة</p>
        {topProducts.length === 0 ? (
          <p className="text-body-sm text-ink-muted">لا توجد منتجات بعد.</p>
        ) : (
          <div className="flex flex-col gap-2.5">
            {topProducts.map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <img src={p.images[0]} alt="" className="h-10 w-10 rounded-lg object-cover" />
                <p className="text-body-sm flex-1 truncate text-ink">{p.name}</p>
                <span className="text-caption flex items-center gap-1 text-ink-muted">
                  <Eye size={12} /> {arNum(p.viewCount)}
                </span>
              </div>
            ))}
          </div>
        )}
        <Link to="/dashboard/products" className="text-body-sm mt-3 inline-block font-semibold text-deep-green">
          إدارة المنتجات ({arNum(products.length)}) ←
        </Link>
      </div>
    </div>
  );
}
