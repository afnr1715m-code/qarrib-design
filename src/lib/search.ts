import type { Category, CategoryId, Product, Project } from "../types/domain";
import { categoryMatches } from "./categoryHierarchy";
import { effectivePrice } from "./price";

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
  const query = filters.query.trim().toLowerCase();
  let result = visibleProjects(projects).filter((p) => {
    if (query && !p.name.toLowerCase().includes(query) && !p.description.toLowerCase().includes(query)) return false;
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
  const query = filters.query.trim().toLowerCase();
  let result = products.filter((p) => {
    if (p.isHidden || p.availability === "unavailable") return false;
    const project = projectsById.get(p.projectId);
    if (!project || project.status !== "accepted") return false;
    if (query && !p.name.toLowerCase().includes(query) && !project.name.toLowerCase().includes(query)) return false;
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
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const names = new Set<string>();
  for (const p of products) if (p.name.toLowerCase().includes(q)) names.add(p.name);
  for (const p of visibleProjects(projects)) if (p.name.toLowerCase().includes(q)) names.add(p.name);
  return Array.from(names).slice(0, limit);
}
