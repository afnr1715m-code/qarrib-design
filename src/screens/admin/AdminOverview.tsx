import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FolderKanban, Clock, Package, Eye, MousePointerClick, MapPin, Tags, Users, Store, TrendingUp } from "lucide-react";
import { useProjectsStore } from "../../store/projectsStore";
import { useProductsStore } from "../../store/productsStore";
import { useCategoriesStore } from "../../store/categoriesStore";
import { adminOverviewStats } from "../../lib/platformStats";
import { arNum } from "../../lib/numerals";
import Badge from "../../components/ui/Badge";
import { PROJECT_STATUS_LABEL } from "../../lib/projectStatus";
import InitialsAvatar from "../../components/ui/InitialsAvatar";
import Skeleton from "../../components/ui/Skeleton";
import { supabase } from "../../lib/supabaseClient";

interface GrowthCounts {
  customers: number;
  customersLast30: number;
  sellers: number;
  sellersLast30: number;
}

/** Registered accounts by role, all-time and last 30 days. Admins can read
 * every profile (profiles_select_own_or_admin), so these are plain counts. */
async function fetchGrowthCounts(): Promise<GrowthCounts> {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const count = async (role: "customer" | "seller", recent: boolean) => {
    let q = supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", role);
    if (recent) q = q.gte("created_at", since);
    const { count: n, error } = await q;
    if (error) throw error;
    return n ?? 0;
  };
  const [customers, customersLast30, sellers, sellersLast30] = await Promise.all([
    count("customer", false),
    count("customer", true),
    count("seller", false),
    count("seller", true),
  ]);
  return { customers, customersLast30, sellers, sellersLast30 };
}

export default function AdminOverview() {
  const projects = useProjectsStore((s) => s.projects);
  const fetchProjects = useProjectsStore((s) => s.fetchProjects);
  const products = useProductsStore((s) => s.products);
  const fetchProducts = useProductsStore((s) => s.fetchProducts);
  const categories = useCategoriesStore((s) => s.categories);
  const stats = useMemo(() => adminOverviewStats(projects, products), [projects, products]);

  // Same reasoning as AdminProjects: the global lists are only ever fetched
  // once at app bootstrap, so this page would otherwise keep showing
  // projects/products long after they were deleted elsewhere.
  useEffect(() => {
    fetchProjects();
    fetchProducts();
  }, [fetchProjects, fetchProducts]);
  const categoryLabel = (id: string) => categories.find((c) => c.id === id)?.label ?? id;

  const [growth, setGrowth] = useState<GrowthCounts | null>(null);
  const [growthError, setGrowthError] = useState(false);
  useEffect(() => {
    let cancelled = false;
    fetchGrowthCounts().then(
      (g) => !cancelled && setGrowth(g),
      () => !cancelled && setGrowthError(true)
    );
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-h1 text-ink">نظرة عامة</h1>

      <section className="rounded-2xl border border-line bg-white p-4 md:p-5">
        <p className="text-body-sm mb-3 flex items-center gap-1.5 font-semibold text-ink">
          <TrendingUp size={15} className="text-deep-green" /> نمو قَرِّب
        </p>
        {growthError ? (
          <p className="text-body-sm text-terracotta">تعذّر تحميل الأعداد، حدّث الصفحة للمحاولة مرة أخرى.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Users, label: "العملاء المسجّلون", total: growth?.customers, recent: growth?.customersLast30 },
              { icon: Store, label: "الأسر وأصحاب المشاريع المسجّلون", total: growth?.sellers, recent: growth?.sellersLast30 },
            ].map((g) => (
              <div key={g.label} className="flex flex-col gap-1.5 rounded-xl bg-warm-cream p-3.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-deep-green">
                  <g.icon size={16} />
                </span>
                {g.total === undefined ? (
                  <>
                    <Skeleton className="h-7 w-14 rounded-lg" />
                    <Skeleton className="h-3 w-24 rounded-full" />
                  </>
                ) : (
                  <>
                    <p className="text-[1.75rem] font-bold leading-none text-deep-green">{arNum(g.total)}</p>
                    <p className="text-caption text-ink-muted">{g.label}</p>
                    <p className="text-caption font-semibold text-deep-green">
                      {g.recent ? `${arNum(g.recent)} جدد خلال آخر ٣٠ يومًا` : "لا تسجيلات جديدة خلال آخر ٣٠ يومًا"}
                    </p>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { icon: FolderKanban, label: "إجمالي المشاريع", value: stats.totalProjects },
          { icon: Clock, label: "طلبات قيد المراجعة", value: stats.pendingProjects },
          { icon: Package, label: "المنتجات المنشورة", value: stats.totalProducts },
          { icon: Eye, label: "زيارات المنصة", value: stats.totalVisits },
          { icon: MousePointerClick, label: "نقرات واتساب", value: stats.totalWhatsappClicks },
          { icon: FolderKanban, label: "المشاريع النشطة", value: stats.activeProjects },
        ].map((s) => (
          <div key={s.label} className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-warm-beige text-deep-green">
              <s.icon size={16} />
            </span>
            <p className="text-h2 text-ink">{s.value.toLocaleString("ar-SA")}</p>
            <p className="text-caption text-ink-muted">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-body-sm mb-3 flex items-center gap-1.5 font-semibold text-ink">
            <MapPin size={15} className="text-deep-green" /> أكثر المدن نشاطًا
          </p>
          {stats.topCities.map(([city, count]) => (
            <div key={city} className="flex items-center justify-between border-t border-line py-2 first:border-t-0">
              <span className="text-body-sm text-ink">{city}</span>
              <span className="text-caption text-ink-muted">{arNum(count)} مشروع</span>
            </div>
          ))}
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-body-sm mb-3 flex items-center gap-1.5 font-semibold text-ink">
            <Tags size={15} className="text-deep-green" /> أكثر التصنيفات انتشارًا
          </p>
          {stats.topCategories.map(([cat, count]) => (
            <div key={cat} className="flex items-center justify-between border-t border-line py-2 first:border-t-0">
              <span className="text-body-sm text-ink">{categoryLabel(cat)}</span>
              <span className="text-caption text-ink-muted">{arNum(count)} مشروع</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-4">
        <p className="text-body-sm mb-3 font-semibold text-ink">أحدث المشاريع المنضمة</p>
        <div className="flex flex-col gap-2.5">
          {stats.recentlyJoined.map((p) => (
            <Link key={p.id} to={`/admin/projects/${p.id}`} className="flex items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-warm-cream">
              {p.logoImage ? (
                <img src={p.logoImage} alt="" className="h-9 w-9 rounded-lg object-cover" />
              ) : (
                <InitialsAvatar name={p.name} className="h-9 w-9 rounded-lg" />
              )}
              <p className="text-body-sm flex-1 truncate text-ink">{p.name}</p>
              <Badge tone={p.status === "accepted" ? "green" : p.status === "pending" ? "sage" : "terracotta"}>
                {PROJECT_STATUS_LABEL[p.status]}
              </Badge>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
