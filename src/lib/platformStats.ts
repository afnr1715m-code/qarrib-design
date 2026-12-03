import type { Product, Project } from "../types/domain";

export function adminOverviewStats(projects: Project[], products: Product[]) {
  const accepted = projects.filter((p) => p.status === "accepted");
  const pending = projects.filter((p) => p.status === "pending");
  const visiblePublished = products.filter((p) => !p.isHidden);

  const cityCounts = new Map<string, number>();
  const categoryCounts = new Map<string, number>();
  for (const p of accepted) {
    cityCounts.set(p.city, (cityCounts.get(p.city) ?? 0) + 1);
    categoryCounts.set(p.category, (categoryCounts.get(p.category) ?? 0) + 1);
  }

  const topCities = Array.from(cityCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const topCategories = Array.from(categoryCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const totalVisits = projects.reduce((sum, p) => sum + p.stats.visits, 0);
  const totalWhatsappClicks = projects.reduce((sum, p) => sum + p.stats.whatsappClicks, 0);

  const recentlyJoined = [...projects].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt)).slice(0, 6);

  return {
    totalProjects: projects.length,
    activeProjects: accepted.length,
    pendingProjects: pending.length,
    totalProducts: visiblePublished.length,
    totalVisits,
    totalWhatsappClicks,
    topCities,
    topCategories,
    recentlyJoined,
  };
}

export interface StatPoint {
  label: string;
  value: number;
}

/** Deterministic mock 7-point trend derived from a base number, for seller/
 * admin bar charts — no backend time-series exists, so this fans a stable
 * pseudo-random-looking series out of the stored total instead of inventing
 * fresh random numbers on every render. */
export function mockTrend(base: number, days = 7): StatPoint[] {
  const dayLabels = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
  const points: StatPoint[] = [];
  let seed = base || 1;
  for (let i = 0; i < days; i++) {
    seed = (seed * 9301 + 49297) % 233280;
    const factor = 0.5 + (seed / 233280) * 0.9;
    points.push({ label: dayLabels[i % 7], value: Math.max(1, Math.round((base / days) * factor)) });
  }
  return points;
}
