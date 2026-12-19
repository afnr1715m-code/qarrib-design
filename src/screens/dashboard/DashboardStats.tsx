import { useEffect, useMemo, useState } from "react";
import { TrendingUp, Eye, MousePointerClick, Users } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useProjectsStore } from "../../store/projectsStore";
import { useProductsStore } from "../../store/productsStore";
import { arNum } from "../../lib/numerals";
import SafeImage from "../../components/ui/SafeImage";
import PillTabs from "../../components/ui/PillTabs";
import Skeleton from "../../components/ui/Skeleton";
import { supabase } from "../../lib/supabaseClient";

type Period = "7" | "30" | "all";

const PERIOD_CAPTION: Record<Period, string> = {
  "7": "آخر ٧ أيام",
  "30": "آخر ٣٠ يومًا",
  all: "الإجمالي منذ انضمام متجرك",
};

interface PeriodStats {
  visits: number;
  product_views: number;
  whatsapp_clicks: number;
  top_products: { product_id: string; views: number }[];
}

/** One real number per card. The database keeps running totals only (no
 * per-day history), so the earlier 7-day bars were an estimate spread from
 * the total — and they didn't render. Showing the true total instead. */
function StatCard({ total, emptyText, caption, loading }: { total: number; emptyText: string; caption: string; loading?: boolean }) {
  return (
    <div className="flex h-24 flex-col justify-center">
      {loading ? (
        <>
          <Skeleton className="h-8 w-16 rounded-lg" />
          <Skeleton className="mt-2.5 h-3 w-32 rounded-full" />
        </>
      ) : total > 0 ? (
        <>
          <p className="text-[2rem] font-bold leading-none text-deep-green">{arNum(total)}</p>
          <p className="text-caption mt-2 text-ink-muted">{caption}</p>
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

  // Period filter. Dated counts come from get_project_period_stats (migration
  // 20261219000001). Until that migration runs the function doesn't exist:
  // the period buttons stay hidden and the page shows the all-time totals.
  const [period, setPeriod] = useState<Period>("all");
  const [periodsAvailable, setPeriodsAvailable] = useState(false);
  const [periodStats, setPeriodStats] = useState<PeriodStats | null>(null);
  const [periodLoading, setPeriodLoading] = useState(false);
  const [periodError, setPeriodError] = useState(false);

  useEffect(() => {
    if (!currentProjectId) return;
    let cancelled = false;
    supabase.rpc("get_project_period_stats", { p_project_id: currentProjectId, p_days: 7 }).then(({ error }) => {
      if (!cancelled) setPeriodsAvailable(!error);
    });
    return () => {
      cancelled = true;
    };
  }, [currentProjectId]);

  function choosePeriod(next: Period) {
    setPeriod(next);
    setPeriodStats(null);
    setPeriodError(false);
    if (next === "all" || !currentProjectId) return;
    setPeriodLoading(true);
    supabase.rpc("get_project_period_stats", { p_project_id: currentProjectId, p_days: Number(next) }).then(({ data, error }) => {
      setPeriodLoading(false);
      if (error || !data) setPeriodError(true);
      else setPeriodStats(data as PeriodStats);
    });
  }

  const isPeriod = period !== "all";
  const totals = isPeriod
    ? {
        visits: periodStats?.visits ?? 0,
        productViews: periodStats?.product_views ?? 0,
        clicks: periodStats?.whatsapp_clicks ?? 0,
      }
    : { visits: project?.stats.visits ?? 0, productViews: Math.max(productViews, project?.stats.productViews ?? 0), clicks: project?.stats.whatsappClicks ?? 0 };
  const topList = useMemo(() => {
    if (!isPeriod) return topProducts.filter((p) => p.viewCount > 0).map((p) => ({ product: p, views: p.viewCount }));
    return (periodStats?.top_products ?? [])
      .map((t) => ({ product: products.find((p) => p.id === t.product_id), views: t.views }))
      .filter((t): t is { product: (typeof products)[number]; views: number } => !!t.product);
  }, [isPeriod, periodStats, topProducts, products]);

  if (!project) return null;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-h1 text-ink">الإحصائيات</h1>
      <p className="text-caption text-ink-muted">أرقام حقيقية تتحدّث تلقائيًا مع كل زيارة ومشاهدة وضغطة على واتساب.</p>

      {periodsAvailable && (
        <div className="flex flex-col gap-1.5">
          <PillTabs
            options={[
              { value: "7", label: "آخر أسبوع" },
              { value: "30", label: "آخر شهر" },
              { value: "all", label: "منذ الانضمام" },
            ]}
            value={period}
            onChange={choosePeriod}
          />
          {periodError && (
            <p className="text-caption text-terracotta">تعذّر تحميل أرقام هذه الفترة، حاول مرة أخرى.</p>
          )}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-body-sm mb-3 flex items-center gap-1.5 font-semibold text-ink">
            <Users size={15} className="text-deep-green" /> زيارات المتجر
          </p>
          <StatCard total={totals.visits} caption={PERIOD_CAPTION[period]} loading={periodLoading} emptyText={isPeriod ? "لا توجد زيارات في هذه الفترة." : "لا توجد زيارات بعد."} />
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-body-sm mb-3 flex items-center gap-1.5 font-semibold text-ink">
            <Eye size={15} className="text-deep-green" /> مشاهدات المنتجات
          </p>
          <StatCard total={totals.productViews} caption={PERIOD_CAPTION[period]} loading={periodLoading} emptyText={isPeriod ? "لا توجد مشاهدات في هذه الفترة." : "لا توجد مشاهدات بعد."} />
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-body-sm mb-3 flex items-center gap-1.5 font-semibold text-ink">
            <MousePointerClick size={15} className="text-deep-green" /> نقرات واتساب
          </p>
          <StatCard total={totals.clicks} caption={PERIOD_CAPTION[period]} loading={periodLoading} emptyText={isPeriod ? "لا توجد نقرات في هذه الفترة." : "لا توجد نقرات بعد."} />
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-4">
        <p className="text-body-sm mb-3 flex items-center gap-1.5 font-semibold text-ink">
          <TrendingUp size={15} className="text-deep-green" /> أكثر المنتجات جذبًا للزوار
        </p>
        {topList.length === 0 ? (
          <p className="text-body-sm text-ink-muted">لا توجد بيانات كافية بعد.</p>
        ) : (
          <div className="flex flex-col gap-2.5">
            {topList.map(({ product: p, views }, i) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="text-caption flex h-6 w-6 items-center justify-center rounded-full bg-warm-beige font-bold text-deep-green">
                  {arNum(i + 1)}
                </span>
                <SafeImage src={p.images[0]} alt={p.name} className="h-9 w-9 shrink-0 rounded-lg object-cover" />
                <p className="text-body-sm flex-1 truncate text-ink">{p.name}</p>
                <span className="text-caption text-ink-muted">{arNum(views)} مشاهدة</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
