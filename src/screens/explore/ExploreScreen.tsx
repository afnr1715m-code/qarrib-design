import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, Search, X } from "lucide-react";
import { useProjectsStore } from "../../store/projectsStore";
import { useProductsStore } from "../../store/productsStore";
import { useCategoriesStore } from "../../store/categoriesStore";
import { useCitiesStore } from "../../store/citiesStore";
import { useSearchHistoryStore } from "../../store/searchHistoryStore";
import { filterProjects, filterProducts, searchSuggestions } from "../../lib/search";
import {
  buildExploreParams,
  parseExploreParams,
  parsePrice,
  DEFAULT_EXPLORE_STATE,
  type ExploreState,
  type ExploreMode,
} from "../../lib/exploreParams";
import { getMainCategories, getSubcategories } from "../../lib/categoryHierarchy";
import { arNum } from "../../lib/numerals";
import useCatalogStatus from "../../hooks/useCatalogStatus";
import useSeo from "../../hooks/useSeo";
import PillTabs from "../../components/ui/PillTabs";
import ProjectCard from "../../components/cards/ProjectCard";
import ProductCard from "../../components/cards/ProductCard";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import { ProductCardSkeleton, ProjectCardSkeleton } from "../../components/ui/Skeleton";
import CityPicker from "../../components/CityPicker";

const SEARCH_DEBOUNCE_MS = 300;

const DELIVERY_LABEL = { delivery: "يوفّر توصيل", pickup: "يوفّر استلام" } as const;
const SORT_LABEL = { featured: "المميزة", "most-visited": "الأكثر زيارة" } as const;

export default function ExploreScreen() {
  const [searchParams, setSearchParams] = useSearchParams();
  const projects = useProjectsStore((s) => s.projects);
  const products = useProductsStore((s) => s.products);
  const categories = useCategoriesStore((s) => s.categories);
  const cities = useCitiesStore((s) => s.cities);
  const addTerm = useSearchHistoryStore((s) => s.addTerm);
  const recent = useSearchHistoryStore((s) => s.recent);
  const { ready, failed, retry } = useCatalogStatus();

  const projectsById = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);
  const categoriesById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  // The URL is the source of truth. Category/city values are validated only
  // once their lists have loaded, so a shared link isn't reset while loading.
  const state = useMemo(
    () =>
      parseExploreParams(
        searchParams,
        categories.length > 0 ? (id) => categoriesById.has(id) : undefined,
        cities.length > 0 ? (name) => cities.includes(name) : undefined
      ),
    [searchParams, categories.length, categoriesById, cities]
  );
  const { mode } = state;

  /** `push` adds a history entry (filter taps, so Back undoes them); typing
   * replaces the current entry so Back doesn't step through every letter. */
  // Read through a ref: the debounced search/price timers call update()
  // from an older render, and must not undo a filter tapped meanwhile.
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  });
  function update(patch: Partial<ExploreState>, { push = true }: { push?: boolean } = {}) {
    setSearchParams(buildExploreParams({ ...stateRef.current, ...patch }), { replace: !push, preventScrollReset: true });
  }

  // Search box: local text, debounced into the URL. `lastWrittenQuery` is the
  // value this page itself last put in the URL; any other URL value came from
  // outside (Back/Forward, a link) and is copied into the box. Adjusted during
  // render (React's "derive from props" pattern), not in an effect.
  const [queryInput, setQueryInput] = useState(state.query);
  const [lastWrittenQuery, setLastWrittenQuery] = useState(state.query);
  const [seenUrlQuery, setSeenUrlQuery] = useState(state.query);
  if (state.query !== seenUrlQuery) {
    setSeenUrlQuery(state.query);
    if (state.query !== lastWrittenQuery) {
      setLastWrittenQuery(state.query);
      setQueryInput(state.query);
    }
  }
  useEffect(() => {
    if (queryInput === state.query) return;
    const t = window.setTimeout(() => {
      setLastWrittenQuery(queryInput);
      update({ query: queryInput }, { push: false });
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryInput]);

  // Price boxes: same pattern.
  const [minInput, setMinInput] = useState(state.priceMin?.toString() ?? "");
  const [maxInput, setMaxInput] = useState(state.priceMax?.toString() ?? "");
  const [seenPrices, setSeenPrices] = useState([state.priceMin, state.priceMax]);
  if (seenPrices[0] !== state.priceMin || seenPrices[1] !== state.priceMax) {
    setSeenPrices([state.priceMin, state.priceMax]);
    if (parsePrice(minInput) !== state.priceMin) setMinInput(state.priceMin?.toString() ?? "");
    if (parsePrice(maxInput) !== state.priceMax) setMaxInput(state.priceMax?.toString() ?? "");
  }
  useEffect(() => {
    const min = parsePrice(minInput);
    const max = parsePrice(maxInput);
    if (min === state.priceMin && max === state.priceMax) return;
    const t = window.setTimeout(() => update({ priceMin: min, priceMax: max }, { push: false }), 500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minInput, maxInput]);

  const hasExtraFilters = state.city !== "all" || state.delivery !== "all" || state.sort !== "newest" || state.priceMin != null || state.priceMax != null;
  const [showFilters, setShowFilters] = useState(hasExtraFilters);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const mainCategories = useMemo(() => getMainCategories(categories), [categories]);
  const activeMainId = useMemo(() => {
    if (state.category === "all") return "all";
    const cat = categoriesById.get(state.category);
    return cat?.parentId ?? cat?.id ?? "all";
  }, [state.category, categoriesById]);
  const subcategories = useMemo(
    () => (activeMainId === "all" ? [] : getSubcategories(categories, activeMainId)),
    [categories, activeMainId]
  );

  const resultsProjects = useMemo(
    () => filterProjects(projects, state, categoriesById),
    [projects, state, categoriesById]
  );
  const resultsProducts = useMemo(
    () => filterProducts(products, projectsById, state, categoriesById),
    [products, projectsById, state, categoriesById]
  );
  const suggestions = useMemo(() => searchSuggestions(products, projects, queryInput), [products, projects, queryInput]);

  useSeo({
    title: state.query ? `نتائج البحث عن "${state.query}"` : "استكشف المشاريع والمنتجات المحلية",
    description: "ابحث في منتجات الأسر المنتجة والمشاريع المنزلية في السعودية حسب المدينة والتصنيف والسعر، وتواصل مع صاحب المشروع مباشرة.",
    // Filtered result pages are thin duplicates of /explore — keep them out of the index.
    noindex: searchParams.toString() !== "",
    canonicalPath: "/explore",
  });

  function commitSearch(term: string) {
    const trimmed = term.trim();
    if (trimmed) addTerm(trimmed);
    setShowSuggestions(false);
    setLastWrittenQuery(term);
    setQueryInput(term);
    if (term !== state.query) update({ query: term });
  }

  const chips: { key: string; label: string; clear: Partial<ExploreState> }[] = [];
  if (state.query.trim()) chips.push({ key: "query", label: `"${state.query.trim()}"`, clear: { query: "" } });
  if (state.category !== "all") {
    chips.push({ key: "category", label: categoriesById.get(state.category)?.label ?? state.category, clear: { category: "all" } });
  }
  if (state.city !== "all") chips.push({ key: "city", label: state.city, clear: { city: "all" } });
  if (state.delivery !== "all") chips.push({ key: "delivery", label: DELIVERY_LABEL[state.delivery], clear: { delivery: "all" } });
  if (mode === "products" && state.priceMin != null) chips.push({ key: "min", label: `من ${arNum(state.priceMin)} ر.س`, clear: { priceMin: null } });
  if (mode === "products" && state.priceMax != null) chips.push({ key: "max", label: `إلى ${arNum(state.priceMax)} ر.س`, clear: { priceMax: null } });
  if (state.sort !== "newest") chips.push({ key: "sort", label: SORT_LABEL[state.sort], clear: { sort: "newest" } });

  function clearAll() {
    setLastWrittenQuery("");
    setQueryInput("");
    setSearchParams(buildExploreParams({ ...DEFAULT_EXPLORE_STATE, mode }), { preventScrollReset: true });
  }

  const resultCount = mode === "products" ? resultsProducts.length : resultsProjects.length;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 md:px-8">
      <h1 className="sr-only">استكشف المشاريع والمنتجات</h1>
      <div className="relative">
        <div className="flex h-12 items-center gap-2.5 rounded-full border border-line bg-white px-4 shadow-card">
          <Search size={18} className="shrink-0 text-ink-muted" />
          <input
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => window.setTimeout(() => setShowSuggestions(false), 150)}
            onKeyDown={(e) => e.key === "Enter" && commitSearch(queryInput)}
            placeholder="ابحث عن منتج أو مشروع منزلي"
            aria-label="ابحث عن منتج أو مشروع منزلي"
            enterKeyHint="search"
            className="text-body w-full bg-transparent text-ink outline-none placeholder:text-ink-muted"
          />
        </div>
        {showSuggestions && (queryInput ? suggestions.length > 0 : recent.length > 0) && (
          <div className="absolute top-full z-20 mt-1.5 w-full rounded-2xl border border-line bg-white p-2 shadow-float">
            {(queryInput ? suggestions : recent).map((term) => (
              <button
                key={term}
                type="button"
                onMouseDown={() => commitSearch(term)}
                className="text-body-sm block w-full rounded-xl px-3 py-2 text-start text-ink transition-colors hover:bg-warm-cream"
              >
                {term}
              </button>
            ))}
          </div>
        )}
      </div>

      <PillTabs
        options={[
          { value: "products", label: "منتجات" },
          { value: "projects", label: "مشاريع" },
        ]}
        value={mode}
        onChange={(v: ExploreMode) => update({ mode: v })}
      />

      <PillTabs
        options={[{ value: "all", label: "كل الفئات" }, ...mainCategories.map((c) => ({ value: c.id, label: c.label }))]}
        value={activeMainId}
        onChange={(v) => update({ category: v })}
      />

      {subcategories.length > 0 && (
        <PillTabs
          options={subcategories.map((c) => ({ value: c.id, label: c.label }))}
          value={state.category}
          onChange={(v) => update({ category: v })}
        />
      )}

      <button
        type="button"
        onClick={() => setShowFilters((s) => !s)}
        aria-expanded={showFilters}
        className="text-body-sm flex w-fit items-center gap-1.5 rounded-full border border-line bg-white px-4 py-1.5 font-semibold text-ink"
      >
        <SlidersHorizontal size={14} /> فلاتر إضافية
      </button>

      {showFilters && (
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4">
          <div>
            <p className="text-caption mb-1.5 font-semibold text-ink-muted">المدينة</p>
            <CityPicker value={state.city} onChange={(v) => update({ city: v })} allLabel="كل المدن" className="max-w-xs" />
          </div>
          <div>
            <p className="text-caption mb-1.5 font-semibold text-ink-muted">التوصيل أو الاستلام</p>
            <PillTabs
              options={[
                { value: "all", label: "الكل" },
                { value: "delivery", label: "يوفّر توصيل" },
                { value: "pickup", label: "يوفّر استلام" },
              ]}
              value={state.delivery}
              onChange={(v) => update({ delivery: v })}
            />
          </div>
          <div>
            <p className="text-caption mb-1.5 font-semibold text-ink-muted">الترتيب</p>
            <PillTabs
              options={[
                { value: "newest", label: "الأحدث" },
                { value: "featured", label: "المميزة" },
                { value: "most-visited", label: "الأكثر زيارة" },
              ]}
              value={state.sort}
              onChange={(v) => update({ sort: v })}
            />
          </div>
          {mode === "products" && (
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-caption font-semibold text-ink-muted">أقل سعر (ر.س)</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={minInput}
                  onChange={(e) => setMinInput(e.target.value)}
                  className="text-body-sm mt-1 w-full rounded-xl border border-line px-3 py-2 outline-none focus:border-primary-green"
                />
              </label>
              <label className="block">
                <span className="text-caption font-semibold text-ink-muted">أعلى سعر (ر.س)</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={maxInput}
                  onChange={(e) => setMaxInput(e.target.value)}
                  className="text-body-sm mt-1 w-full rounded-xl border border-line px-3 py-2 outline-none focus:border-primary-green"
                />
              </label>
              {(minInput.trim() !== "" && parsePrice(minInput) == null) || (maxInput.trim() !== "" && parsePrice(maxInput) == null) ? (
                <p className="text-caption col-span-2 text-terracotta">اكتب السعر بالأرقام فقط، مثل 50.</p>
              ) : null}
            </div>
          )}
        </div>
      )}

      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2" aria-label="الفلاتر المطبّقة">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => {
                if (chip.key === "query") {
                  setLastWrittenQuery("");
                  setQueryInput("");
                }
                update(chip.clear);
              }}
              aria-label={`إزالة فلتر ${chip.label}`}
              className="text-caption flex items-center gap-1 rounded-full bg-light-sage/60 px-3 py-1.5 font-semibold text-deep-green transition-colors hover:bg-light-sage"
            >
              {chip.label}
              <X size={12} />
            </button>
          ))}
          <button type="button" onClick={clearAll} className="text-caption px-1 font-semibold text-ink-muted underline hover:text-deep-green">
            مسح الكل
          </button>
        </div>
      )}

      {failed ? (
        <ErrorState onRetry={retry} />
      ) : !ready ? (
        <>
          <p className="text-body-sm text-ink-muted" aria-live="polite">جارٍ تحميل النتائج...</p>
          {mode === "products" ? (
            <div className="grid grid-cols-3 gap-3 md:grid-cols-4 md:gap-4">
              {Array.from({ length: 8 }, (_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3 md:gap-4">
              {Array.from({ length: 6 }, (_, i) => (
                <ProjectCardSkeleton key={i} className="w-full" compactOnMobile compactClassName="w-full" />
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <p className="text-body-sm text-ink-muted" aria-live="polite">
            {arNum(resultCount)} نتيجة
          </p>
          {resultCount === 0 ? (
            <EmptyState icon={<Search size={26} />} title="لا توجد نتائج" body="جرّب تغيير كلمات البحث أو الفلاتر." />
          ) : mode === "products" ? (
            <div className="grid grid-cols-3 gap-3 md:grid-cols-4 md:gap-4">
              {resultsProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3 md:gap-4">
              {resultsProjects.map((p) => (
                <ProjectCard key={p.id} project={p} className="w-full" compactOnMobile compactClassName="w-full" />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
