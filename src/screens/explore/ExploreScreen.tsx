import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, Search } from "lucide-react";
import { useProjectsStore } from "../../store/projectsStore";
import { useProductsStore } from "../../store/productsStore";
import { useCategoriesStore } from "../../store/categoriesStore";
import { useCitiesStore } from "../../store/citiesStore";
import { useSearchHistoryStore } from "../../store/searchHistoryStore";
import { filterProjects, filterProducts, searchSuggestions, DEFAULT_FILTERS, type ExploreFilters } from "../../lib/search";
import { getMainCategories, getSubcategories } from "../../lib/categoryHierarchy";
import { arNum } from "../../lib/numerals";
import PillTabs from "../../components/ui/PillTabs";
import ProjectCard from "../../components/cards/ProjectCard";
import ProductCard from "../../components/cards/ProductCard";
import EmptyState from "../../components/ui/EmptyState";

type Mode = "products" | "projects";

export default function ExploreScreen() {
  const [searchParams] = useSearchParams();
  const projects = useProjectsStore((s) => s.projects);
  const products = useProductsStore((s) => s.products);
  const categories = useCategoriesStore((s) => s.categories);
  const cities = useCitiesStore((s) => s.cities);
  const addTerm = useSearchHistoryStore((s) => s.addTerm);
  const recent = useSearchHistoryStore((s) => s.recent);

  const [mode, setMode] = useState<Mode>((searchParams.get("mode") as Mode) || "products");
  const [filters, setFilters] = useState<ExploreFilters>({
    ...DEFAULT_FILTERS,
    query: searchParams.get("query") ?? "",
    category: searchParams.get("category") ?? "all",
    city: searchParams.get("city") ?? "all",
    sort: (searchParams.get("sort") as ExploreFilters["sort"]) ?? "newest",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    if (searchParams.get("mode")) setMode(searchParams.get("mode") as Mode);
  }, [searchParams]);

  const projectsById = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);
  const categoriesById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const mainCategories = useMemo(() => getMainCategories(categories), [categories]);
  const activeMainId = useMemo(() => {
    if (filters.category === "all") return "all";
    const cat = categoriesById.get(filters.category);
    return cat?.parentId ?? cat?.id ?? "all";
  }, [filters.category, categoriesById]);
  const subcategories = useMemo(
    () => (activeMainId === "all" ? [] : getSubcategories(categories, activeMainId)),
    [categories, activeMainId]
  );

  const resultsProjects = useMemo(
    () => filterProjects(projects, filters, categoriesById),
    [projects, filters, categoriesById]
  );
  const resultsProducts = useMemo(
    () => filterProducts(products, projectsById, filters, categoriesById),
    [products, projectsById, filters, categoriesById]
  );
  const suggestions = useMemo(
    () => searchSuggestions(products, projects, filters.query),
    [products, projects, filters.query]
  );

  function commitSearch(term: string) {
    if (term.trim()) addTerm(term.trim());
    setShowSuggestions(false);
  }

  const resultCount = mode === "products" ? resultsProducts.length : resultsProjects.length;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 md:px-8">
      <div className="relative">
        <div className="flex h-12 items-center gap-2.5 rounded-full border border-line bg-white px-4 shadow-card">
          <Search size={18} className="shrink-0 text-ink-muted" />
          <input
            value={filters.query}
            onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => window.setTimeout(() => setShowSuggestions(false), 150)}
            onKeyDown={(e) => e.key === "Enter" && commitSearch(filters.query)}
            placeholder="ابحث عن منتج أو مشروع منزلي"
            className="text-body w-full bg-transparent text-ink outline-none placeholder:text-ink-muted"
          />
        </div>
        {showSuggestions && (filters.query ? suggestions.length > 0 : recent.length > 0) && (
          <div className="absolute top-full z-20 mt-1.5 w-full rounded-2xl border border-line bg-white p-2 shadow-float">
            {(filters.query ? suggestions : recent).map((term) => (
              <button
                key={term}
                type="button"
                onMouseDown={() => {
                  setFilters((f) => ({ ...f, query: term }));
                  commitSearch(term);
                }}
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
        onChange={setMode}
      />

      <PillTabs
        options={[{ value: "all", label: "كل الفئات" }, ...mainCategories.map((c) => ({ value: c.id, label: c.label }))]}
        value={activeMainId}
        onChange={(v) => setFilters((f) => ({ ...f, category: v }))}
      />

      {subcategories.length > 0 && (
        <PillTabs
          options={subcategories.map((c) => ({ value: c.id, label: c.label }))}
          value={filters.category}
          onChange={(v) => setFilters((f) => ({ ...f, category: v }))}
        />
      )}

      <button
        type="button"
        onClick={() => setShowFilters((s) => !s)}
        className="text-body-sm flex w-fit items-center gap-1.5 rounded-full border border-line bg-white px-4 py-1.5 font-semibold text-ink"
      >
        <SlidersHorizontal size={14} /> فلاتر إضافية
      </button>

      {showFilters && (
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4">
          <div>
            <p className="text-caption mb-1.5 font-semibold text-ink-muted">المدينة</p>
            <PillTabs
              options={[{ value: "all", label: "كل المدن" }, ...cities.map((c) => ({ value: c, label: c }))]}
              value={filters.city}
              onChange={(v) => setFilters((f) => ({ ...f, city: v }))}
            />
          </div>
          <div>
            <p className="text-caption mb-1.5 font-semibold text-ink-muted">التوصيل أو الاستلام</p>
            <PillTabs
              options={[
                { value: "all", label: "الكل" },
                { value: "delivery", label: "يوفّر توصيل" },
                { value: "pickup", label: "يوفّر استلام" },
              ]}
              value={filters.delivery}
              onChange={(v) => setFilters((f) => ({ ...f, delivery: v }))}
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
              value={filters.sort}
              onChange={(v) => setFilters((f) => ({ ...f, sort: v }))}
            />
          </div>
          {mode === "products" && (
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-caption font-semibold text-ink-muted">أقل سعر</span>
                <input
                  type="number"
                  value={filters.priceMin ?? ""}
                  onChange={(e) => setFilters((f) => ({ ...f, priceMin: e.target.value ? Number(e.target.value) : null }))}
                  className="text-body-sm mt-1 w-full rounded-xl border border-line px-3 py-2 outline-none focus:border-primary-green"
                />
              </label>
              <label className="block">
                <span className="text-caption font-semibold text-ink-muted">أعلى سعر</span>
                <input
                  type="number"
                  value={filters.priceMax ?? ""}
                  onChange={(e) => setFilters((f) => ({ ...f, priceMax: e.target.value ? Number(e.target.value) : null }))}
                  className="text-body-sm mt-1 w-full rounded-xl border border-line px-3 py-2 outline-none focus:border-primary-green"
                />
              </label>
            </div>
          )}
        </div>
      )}

      <p className="text-body-sm text-ink-muted">{arNum(resultCount)} نتيجة</p>

      {resultCount === 0 ? (
        <EmptyState icon={<Search size={26} />} title="لا توجد نتائج" body="جرّب تغيير كلمات البحث أو الفلاتر." />
      ) : mode === "products" ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {resultsProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {resultsProjects.map((p) => (
            <ProjectCard key={p.id} project={p} className="w-full" />
          ))}
        </div>
      )}
    </div>
  );
}
