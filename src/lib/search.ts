import type { Business, CategoryId, Product, ShippingMode } from "../types/domain";

export type SortKey = "relevance" | "price-asc" | "price-desc" | "rating" | "orders" | "new";

export interface ExploreFilters {
  query: string;
  category: CategoryId | "all";
  city: string | "all";
  shipping: ShippingMode | "all";
  minRating: number;
  maxPrice: number | null;
  sort: SortKey;
}

export const DEFAULT_FILTERS: ExploreFilters = {
  query: "",
  category: "all",
  city: "all",
  shipping: "all",
  minRating: 0,
  maxPrice: null,
  sort: "relevance",
};

function matchesShipping(itemShipping: ShippingMode, filter: ShippingMode | "all"): boolean {
  if (filter === "all") return true;
  if (filter === "local") return itemShipping === "local" || itemShipping === "both";
  if (filter === "nationwide") return itemShipping === "nationwide" || itemShipping === "both";
  return true;
}

export function filterProducts(products: Product[], filters: ExploreFilters): Product[] {
  const query = filters.query.trim().toLowerCase();
  let result = products.filter((p) => {
    if (query && !p.name.toLowerCase().includes(query) && !p.businessName.toLowerCase().includes(query)) return false;
    if (filters.category !== "all" && p.category !== filters.category) return false;
    if (filters.city !== "all" && p.city !== filters.city) return false;
    if (!matchesShipping(p.shipping, filters.shipping)) return false;
    if (p.rating < filters.minRating) return false;
    if (filters.maxPrice != null && p.price > filters.maxPrice) return false;
    return true;
  });

  switch (filters.sort) {
    case "price-asc":
      result = [...result].sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      result = [...result].sort((a, b) => b.price - a.price);
      break;
    case "rating":
      result = [...result].sort((a, b) => b.rating - a.rating);
      break;
    case "orders":
      result = [...result].sort((a, b) => b.orderCount - a.orderCount);
      break;
    default:
      break;
  }
  return result;
}

export function filterBusinesses(
  businesses: Business[],
  filters: Pick<ExploreFilters, "query" | "category" | "city" | "shipping" | "minRating" | "sort">
): Business[] {
  const query = filters.query.trim().toLowerCase();
  let result = businesses.filter((b) => {
    if (query && !b.name.toLowerCase().includes(query)) return false;
    if (filters.category !== "all" && b.category !== filters.category) return false;
    if (filters.city !== "all" && b.city !== filters.city) return false;
    if (!matchesShipping(b.shipping, filters.shipping)) return false;
    if (b.rating < filters.minRating) return false;
    return true;
  });

  switch (filters.sort) {
    case "rating":
      result = [...result].sort((a, b) => b.rating - a.rating);
      break;
    case "new":
      result = [...result].sort((a, b) => Number(b.isNew) - Number(a.isNew));
      break;
    default:
      break;
  }
  return result;
}

export function searchSuggestions(products: Product[], businesses: Business[], query: string, limit = 6): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const names = new Set<string>();
  for (const p of products) if (p.name.toLowerCase().includes(q)) names.add(p.name);
  for (const b of businesses) if (b.name.toLowerCase().includes(q)) names.add(b.name);
  return Array.from(names).slice(0, limit);
}
