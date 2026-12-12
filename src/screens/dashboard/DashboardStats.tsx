import { useMemo } from "react";
import { TrendingUp, Eye, MousePointerClick, Users } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useProjectsStore } from "../../store/projectsStore";
import { useProductsStore } from "../../store/productsStore";
import { mockTrend, type StatPoint } from "../../lib/platformStats";
import { arNum } from "../../lib/numerals";

function StatCard({ total, points, color }: { total: number; points: StatPoint[]; color?: string }) {
  if (total <= 0) {
    return (
      <div className="flex h-32 items-center justify-center">
        <p className="text-body-sm text-ink-muted">لا توجد بيانات كافية بعد.</p>
      </div>
    );
  }
  return <BarChart points={points} color={color} />;
}

function BarChart({ points, color = "var(--color-deep-green)" }: { points: StatPoint[]; color?: string }) {
  const max = Math.max(...points.map((p) => p.value), 1);
  return (
    <div className="flex h-32 items-end gap-2">
      {points.map((p) => (
        <div key={p.label} className="flex flex-1 flex-col items-center gap-1.5">
          <div className="flex w-full flex-1 items-end">
            <div
              className="w-full rounded-t-md transition-all"
              style={{ height: `${Math.max((p.value / max) * 100, 6)}%`, backgroundColor: color }}
            />
          </div>
          <span className="text-caption text-ink-muted">{p.label}</span>
        </div>
      ))}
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

  const visitsTrend = useMemo(() => mockTrend(project?.stats.visits ?? 0), [project]);
  const viewsTrend = useMemo(() => mockTrend(project?.stats.productViews ?? 0), [project]);
  const clicksTrend = useMemo(() => mockTrend(project?.stats.whatsappClicks ?? 0), [project]);
  const topProducts = useMemo(() => [...products].sort((a, b) => b.viewCount - a.viewCount).slice(0, 5), [products]);

  if (!project) return null;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-h1 text-ink">الإحصائيات</h1>
      <p className="text-caption text-ink-muted">بيانات تجريبية توضيحية لآخر ٧ أيام (مقارنة بالفترة السابقة تقريبًا).</p>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-body-sm mb-3 flex items-center gap-1.5 font-semibold text-ink">
            <Users size={15} className="text-deep-green" /> زيارات المتجر
          </p>
          <StatCard total={project.stats.visits} points={visitsTrend} />
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-body-sm mb-3 flex items-center gap-1.5 font-semibold text-ink">
            <Eye size={15} className="text-deep-green" /> مشاهدات المنتجات
          </p>
          <StatCard total={project.stats.productViews} points={viewsTrend} color="var(--color-terracotta)" />
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-body-sm mb-3 flex items-center gap-1.5 font-semibold text-ink">
            <MousePointerClick size={15} className="text-deep-green" /> نقرات واتساب
          </p>
          <StatCard total={project.stats.whatsappClicks} points={clicksTrend} color="var(--color-primary-green)" />
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-4">
        <p className="text-body-sm mb-3 flex items-center gap-1.5 font-semibold text-ink">
          <TrendingUp size={15} className="text-deep-green" /> أكثر المنتجات جذبًا للزوار
        </p>
        {topProducts.length === 0 ? (
          <p className="text-body-sm text-ink-muted">لا توجد بيانات كافية بعد.</p>
        ) : (
          <div className="flex flex-col gap-2.5">
            {topProducts.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="text-caption flex h-6 w-6 items-center justify-center rounded-full bg-warm-beige font-bold text-deep-green">
                  {arNum(i + 1)}
                </span>
                <img src={p.images[0]} alt="" className="h-9 w-9 rounded-lg object-cover" />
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
