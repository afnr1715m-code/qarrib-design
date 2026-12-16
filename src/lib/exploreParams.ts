/** Explore page state ⇄ URL search params. The URL is the single source of
 * truth for search and filters, so a refresh, a shared link, and the
 * browser's back/forward buttons all restore exactly the same results.
 *
 * No imports except types: unit-tested directly with Node. */

export type ExploreMode = "products" | "projects";
export type ExploreSort = "newest" | "featured" | "most-visited";
export type ExploreDelivery = "all" | "delivery" | "pickup";

export interface ExploreState {
  mode: ExploreMode;
  query: string;
  category: string; // "all" or a category id
  city: string; // "all" or a city name
  delivery: ExploreDelivery;
  priceMin: number | null;
  priceMax: number | null;
  sort: ExploreSort;
}

export const DEFAULT_EXPLORE_STATE: ExploreState = {
  mode: "products",
  query: "",
  category: "all",
  city: "all",
  delivery: "all",
  priceMin: null,
  priceMax: null,
  sort: "newest",
};

const MODES: ExploreMode[] = ["products", "projects"];
const SORTS: ExploreSort[] = ["newest", "featured", "most-visited"];
const DELIVERIES: ExploreDelivery[] = ["all", "delivery", "pickup"];

function toWestern(value: string): string {
  return value.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function parsePrice(raw: string | null): number | null {
  if (raw == null || raw.trim() === "") return null;
  const n = Number(toWestern(raw.trim()));
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n);
}

/** Reads the URL. Unknown or malformed values fall back to the default
 * instead of breaking the page. `validCategory`/`validCity` are checked only
 * once their lists are known (pass undefined while still loading). */
export function parseExploreParams(
  params: URLSearchParams,
  validCategory?: (id: string) => boolean,
  validCity?: (name: string) => boolean
): ExploreState {
  const mode = params.get("mode") as ExploreMode;
  const sort = params.get("sort") as ExploreSort;
  const delivery = params.get("delivery") as ExploreDelivery;
  const category = params.get("category") ?? "all";
  const city = params.get("city") ?? "all";

  let priceMin = parsePrice(params.get("min"));
  let priceMax = parsePrice(params.get("max"));
  // A reversed range ("from 200 to 50") is read as the range the user meant.
  if (priceMin != null && priceMax != null && priceMin > priceMax) [priceMin, priceMax] = [priceMax, priceMin];

  return {
    mode: MODES.includes(mode) ? mode : DEFAULT_EXPLORE_STATE.mode,
    query: (params.get("query") ?? "").slice(0, 100),
    category: category !== "all" && validCategory && !validCategory(category) ? "all" : category,
    city: city !== "all" && validCity && !validCity(city) ? "all" : city,
    delivery: DELIVERIES.includes(delivery) ? delivery : DEFAULT_EXPLORE_STATE.delivery,
    priceMin,
    priceMax,
    sort: SORTS.includes(sort) ? sort : DEFAULT_EXPLORE_STATE.sort,
  };
}

/** Writes only non-default values, in a stable order, so links stay short. */
export function buildExploreParams(state: ExploreState): URLSearchParams {
  const p = new URLSearchParams();
  if (state.query.trim()) p.set("query", state.query.trim());
  if (state.mode !== DEFAULT_EXPLORE_STATE.mode) p.set("mode", state.mode);
  if (state.category !== "all") p.set("category", state.category);
  if (state.city !== "all") p.set("city", state.city);
  if (state.delivery !== "all") p.set("delivery", state.delivery);
  if (state.priceMin != null) p.set("min", String(state.priceMin));
  if (state.priceMax != null) p.set("max", String(state.priceMax));
  if (state.sort !== DEFAULT_EXPLORE_STATE.sort) p.set("sort", state.sort);
  return p;
}
