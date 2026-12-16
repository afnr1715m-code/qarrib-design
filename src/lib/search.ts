import type { Category, CategoryId, Product, Project } from "../types/domain";
import { categoryMatches } from "./categoryHierarchy";
import { effectivePrice } from "./price";
import { matchesNormalized, normalizeArabic } from "./arabic";

// Normalized search text is computed once per object and cached, so typing in
// the search box doesn't re-normalize every project/product on each keystroke.
// Store objects are replaced (not mutated) on refetch, so the cache stays valid.
const projectIndex = new WeakMap<Project, string>();
const productIndex = new WeakMap<Product, string>();

function projectSearchText(p: Project): string {
  let text = projectIndex.get(p);
  if (text === undefined) {
    text = normalizeArabic(`${p.name} ${p.description}`);
    projectIndex.set(p, text);
  }
  return text;
}

function productSearchText(p: Product, project: Project | undefined): string {
  let text = productIndex.get(p);
  if (text === undefined) {
    text = normalizeArabic(`${p.name} ${p.description} ${project?.name ?? ""}`);
    productIndex.set(p, text);
  }
  return text;
}

export type SortKey = "newest" | "featured" | "most-visited";
export type DeliveryFilter = "all" | "delivery" | "pickup";

export interface ExploreFilters {
  query: string;
  category: CategoryId | "all";
  city: string | "all";
  delivery: DeliveryFilter;
  priceMin: number | null;
  priceMax: number | null;
  sort: SortKey;
}

export const DEFAULT_FILTERS: ExploreFilters = {
  query: "",
  category: "all",
  city: "all",
  delivery: "all",
  priceMin: null,
  priceMax: null,
  sort: "newest",
};

function visibleProjects(projects: Project[]): Project[] {
  return projects.filter((p) => p.status === "accepted");
}

export function filterProjects(
  projects: Project[],
  filters: ExploreFilters,
  categoriesById: Map<CategoryId, Category>
): Project[] {
  const query = normalizeArabic(filters.query);
  let result = visibleProjects(projects).filter((p) => {
    if (query && !matchesNormalized(projectSearchText(p), query)) return false;
    if (!categoryMatches(p.category, filters.category, categoriesById)) return false;
    if (filters.city !== "all" && p.city !== filters.city) return false;
    if (filters.delivery === "delivery" && !p.deliveryOptions.delivery) return false;
    if (filters.delivery === "pickup" && !p.deliveryOptions.pickup) return false;
    return true;
  });

  result = [...result].sort((a, b) => {
    if (filters.sort === "featured") return Number(b.isFeatured) - Number(a.isFeatured);
    if (filters.sort === "most-visited") return b.stats.visits - a.stats.visits;
    return b.joinedAt.localeCompare(a.joinedAt);
  });
  return result;
}

export function filterProducts(
  products: Product[],
  projectsById: Map<string, Project>,
  filters: ExploreFilters,
  categoriesById: Map<CategoryId, Category>
): Product[] {
  const query = normalizeArabic(filters.query);
  let result = products.filter((p) => {
    if (p.isHidden || p.availability === "unavailable") return false;
    const project = projectsById.get(p.projectId);
    if (!project || project.status !== "accepted") return false;
    if (query && !matchesNormalized(productSearchText(p, project), query)) return false;
    if (!categoryMatches(p.category, filters.category, categoriesById)) return false;
    if (filters.city !== "all" && project.city !== filters.city) return false;
    if (filters.delivery === "delivery" && !project.deliveryOptions.delivery) return false;
    if (filters.delivery === "pickup" && !project.deliveryOptions.pickup) return false;
    const price = effectivePrice(p);
    if (filters.priceMin != null && (price == null || price < filters.priceMin)) return false;
    if (filters.priceMax != null && (price == null || price > filters.priceMax)) return false;
    return true;
  });

  result = [...result].sort((a, b) => {
    if (filters.sort === "featured") {
      const aFeatured = Number(projectsById.get(a.projectId)?.isFeatured);
      const bFeatured = Number(projectsById.get(b.projectId)?.isFeatured);
      return bFeatured - aFeatured;
    }
    if (filters.sort === "most-visited") return b.viewCount - a.viewCount;
    return b.createdAt.localeCompare(a.createdAt);
  });
  return result;
}

export function searchSuggestions(products: Product[], projects: Project[], query: string, limit = 6): string[] {
  const q = normalizeArabic(query);
  if (!q) return [];
  const acceptedIds = new Set(visibleProjects(projects).map((p) => p.id));
  const names = new Set<string>();
  for (const p of products) {
    if (p.isHidden || !acceptedIds.has(p.projectId)) continue;
    if (matchesNormalized(normalizeArabic(p.name), q)) names.add(p.name);
  }
  for (const p of visibleProjects(projects)) if (matchesNormalized(normalizeArabic(p.name), q)) names.add(p.name);
  return Array.from(names).slice(0, limit);
}
