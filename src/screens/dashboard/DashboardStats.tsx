import { useMemo } from "react";
import { TrendingUp, Eye, MousePointerClick, Users } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useProjectsStore } from "../../store/projectsStore";
import { useProductsStore } from "../../store/productsStore";
import { arNum } from "../../lib/numerals";
import SafeImage from "../../components/ui/SafeImage";

/** One real number per card. The database keeps running totals only (no
 * per-day history), so the earlier 7-day bars were an estimate spread from
 * the total — and they didn't render. Showing the true total instead. */
function StatCard({ total, emptyText }: { total: number; emptyText: string }) {
  return (
    <div className="flex h-24 flex-col justify-center">
      {total > 0 ? (
        <>
          <p className="text-[2rem] font-bold leading-none text-deep-green">{arNum(total)}</p>
          <p className="text-caption mt-2 text-ink-muted">الإجمالي منذ انضمام متجرك</p>
        </>
      ) : (
        <p className="text-body-sm text-ink-muted">{emptyText}</p>
      )}
    </div>
  );
}

export default function DashboardStats() {
  const currentProjectId = useAuthStore((s) => s.currentProjectId);
  const project = useProjectsStore((s) => s.projects.find((p) => p.id === currentProjectId));
  const allProducts = useProductsStore((s) => s.products);
  const products = useMemo(
    () => allProducts.filter((p) => p.projectId === currentProjectId),
    [allProducts, currentProjectId]
  );

  // Product views are counted per product (products.view_count); the shop-level
  // product_views counter was never incremented, so add up the products instead.
  const productViews = useMemo(() => products.reduce((sum, p) => sum + p.viewCount, 0), [products]);
  const topProducts = useMemo(() => [...products].sort((a, b) => b.viewCount - a.viewCount).slice(0, 5), [products]);

  if (!project) return null;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-h1 text-ink">الإحصائيات</h1>
      <p className="text-caption text-ink-muted">أرقام حقيقية تتحدّث تلقائيًا مع كل زيارة ومشاهدة وضغطة على واتساب.</p>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-body-sm mb-3 flex items-center gap-1.5 font-semibold text-ink">
            <Users size={15} className="text-deep-green" /> زيارات المتجر
          </p>
          <StatCard total={project.stats.visits} emptyText="لا توجد زيارات بعد." />
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-body-sm mb-3 flex items-center gap-1.5 font-semibold text-ink">
            <Eye size={15} className="text-deep-green" /> مشاهدات المنتجات
          </p>
          <StatCard total={Math.max(productViews, project.stats.productViews)} emptyText="لا توجد مشاهدات بعد." />
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-body-sm mb-3 flex items-center gap-1.5 font-semibold text-ink">
            <MousePointerClick size={15} className="text-deep-green" /> نقرات واتساب
          </p>
          <StatCard total={project.stats.whatsappClicks} emptyText="لا توجد نقرات بعد." />
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-4">
        <p className="text-body-sm mb-3 flex items-center gap-1.5 font-semibold text-ink">
          <TrendingUp size={15} className="text-deep-green" /> أكثر المنتجات جذبًا للزوار
        </p>
        {topProducts.length === 0 || productViews === 0 ? (
          <p className="text-body-sm text-ink-muted">لا توجد بيانات كافية بعد.</p>
        ) : (
          <div className="flex flex-col gap-2.5">
            {topProducts.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="text-caption flex h-6 w-6 items-center justify-center rounded-full bg-warm-beige font-bold text-deep-green">
                  {arNum(i + 1)}
                </span>
                <SafeImage src={p.images[0]} alt={p.name} className="h-9 w-9 shrink-0 rounded-lg object-cover" />
                <p className="text-body-sm flex-1 truncate text-ink">{p.name}</p>
                <span className="text-caption text-ink-muted">{arNum(p.viewCount)} مشاهدة</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
