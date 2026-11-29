import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X, Clock, SlidersHorizontal } from "lucide-react";
import HorizontalLogo from "../../components/HorizontalLogo";
import PillTabs from "../../components/ui/PillTabs";
import ProductCard from "../../components/cards/ProductCard";
import BusinessCard from "../../components/cards/BusinessCard";
import EmptyState from "../../components/ui/EmptyState";
import { CATEGORIES, BUSINESSES, PRODUCTS } from "../../data/mock";
import { MOCK_CITIES } from "../../data/mockSeed";
import { DEFAULT_FILTERS, filterBusinesses, filterProducts, searchSuggestions, type ExploreFilters } from "../../lib/search";
import { useSearchHistoryStore } from "../../store/searchHistoryStore";
import type { CategoryId, ShippingMode } from "../../types/domain";

type Mode = "products" | "stores";

export default function ExploreScreen() {
  const [params] = useSearchParams();
  const [mode, setMode] = useState<Mode>((params.get("mode") as Mode) || "products");
  const [filters, setFilters] = useState<ExploreFilters>(() => ({
    ...DEFAULT_FILTERS,
    category: (params.get("category") as CategoryId) || "all",
    shipping: (params.get("shipping") as ShippingMode) || "all",
    sort: (params.get("sort") as ExploreFilters["sort"]) || "relevance",
  }));
  const [showFilters, setShowFilters] = useState(false);
  const [focused, setFocused] = useState(false);

  const recent = useSearchHistoryStore((s) => s.recent);
  const addTerm = useSearchHistoryStore((s) => s.addTerm);
  const removeTerm = useSearchHistoryStore((s) => s.removeTerm);

  const suggestions = useMemo(
    () => searchSuggestions(PRODUCTS, BUSINESSES, filters.query),
    [filters.query]
  );

  const products = useMemo(() => filterProducts(PRODUCTS, filters), [filters]);
  const businesses = useMemo(() => filterBusinesses(BUSINESSES, filters), [filters]);

  function commitSearch(term: string) {
    setFilters((f) => ({ ...f, query: term }));
    addTerm(term);
    setFocused(false);
  }

  useEffect(() => {
    if (!focused && filters.query.trim()) addTerm(filters.query.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focused]);

  return (
    <div className="flex min-h-full flex-col gap-4 pb-6 pt-4">
      <div className="flex items-center justify-between px-5">
        <HorizontalLogo />
      </div>

      <div className="px-5">
        <div className="relative">
          <div className="flex h-12 items-center gap-2.5 rounded-full border border-line bg-white px-4 shadow-card focus-within:border-primary-green">
            <Search size={18} strokeWidth={1.75} className="shrink-0 text-ink-muted" />
            <input
              value={filters.query}
              onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
              onFocus={() => setFocused(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitSearch(filters.query);
              }}
              placeholder="ابحث عن منتج أو متجر منزلي"
              className="text-body w-full bg-transparent text-ink outline-none placeholder:text-ink-muted"
            />
            {filters.query && (
              <button type="button" onClick={() => setFilters((f) => ({ ...f, query: "" }))} aria-label="مسح">
                <X size={16} className="text-ink-muted" />
              </button>
            )}
          </div>

          {focused && (
            <div className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-10 rounded-2xl border border-line bg-white p-3 shadow-float">
              {filters.query && suggestions.length > 0 && (
                <div className="mb-3">
                  <p className="text-caption mb-1.5 font-semibold text-ink-muted">اقتراحات</p>
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => commitSearch(s)}
                      className="text-body-sm block w-full rounded-lg px-2 py-2 text-start text-ink hover:bg-warm-beige/50"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
              {recent.length > 0 && (
                <div>
                  <p className="text-caption mb-1.5 font-semibold text-ink-muted">عمليات بحث سابقة</p>
                  {recent.map((term) => (
                    <div key={term} className="flex items-center justify-between rounded-lg px-2 py-2 hover:bg-warm-beige/50">
                      <button
                        type="button"
                        onClick={() => commitSearch(term)}
                        className="text-body-sm flex flex-1 items-center gap-2 text-start text-ink"
                      >
                        <Clock size={13} className="text-ink-muted" />
                        {term}
                      </button>
                      <button type="button" onClick={() => removeTerm(term)} aria-label="حذف">
                        <X size={13} className="text-ink-muted" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {!filters.query && recent.length === 0 && (
                <p className="text-body-sm px-2 py-2 text-ink-muted">ابدئي الكتابة للبحث عن منتج أو متجر.</p>
              )}
              <button
                type="button"
                onClick={() => setFocused(false)}
                className="text-body-sm mt-1 w-full rounded-lg px-2 py-2 text-center font-semibold text-deep-green"
              >
                إغلاق
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="px-5">
        <PillTabs
          options={[
            { value: "products" as Mode, label: "منتجات" },
            { value: "stores" as Mode, label: "متاجر" },
          ]}
          value={mode}
          onChange={setMode}
        />
      </div>

      <div className="px-5">
        <PillTabs
          options={[
            { value: "all" as const, label: "كل الفئات" },
            ...CATEGORIES.map((c) => ({ value: c.id as CategoryId | "all", label: c.label })),
          ]}
          value={filters.category}
          onChange={(category) => setFilters((f) => ({ ...f, category }))}
        />
      </div>

      <div className="flex items-center justify-between px-5">
        <button
          type="button"
          onClick={() => setShowFilters((s) => !s)}
          className="text-body-sm flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-ink"
        >
          <SlidersHorizontal size={14} />
          فلاتر إضافية
        </button>
        <span className="text-body-sm text-ink-muted">
          {mode === "products" ? `${products.length} منتج` : `${businesses.length} متجر`}
        </span>
      </div>

      {showFilters && (
        <div className="mx-5 flex flex-col gap-4 rounded-2xl border border-line bg-white p-4">
          <div>
            <p className="text-body-sm mb-2 font-semibold text-ink">المدينة</p>
            <PillTabs
              options={[{ value: "all" as const, label: "كل المدن" }, ...MOCK_CITIES.map((c) => ({ value: c, label: c }))]}
              value={filters.city}
              onChange={(city) => setFilters((f) => ({ ...f, city }))}
            />
          </div>
          <div>
            <p className="text-body-sm mb-2 font-semibold text-ink">التوصيل</p>
            <PillTabs
              options={[
                { value: "all" as const, label: "الكل" },
                { value: "local" as ShippingMode, label: "محلي" },
                { value: "nationwide" as ShippingMode, label: "شحن لكل المملكة" },
              ]}
              value={filters.shipping}
              onChange={(shipping) => setFilters((f) => ({ ...f, shipping }))}
            />
          </div>
          <div>
            <p className="text-body-sm mb-2 font-semibold text-ink">التقييم الأدنى</p>
            <PillTabs
              options={[0, 4, 4.5, 4.8].map((r) => ({ value: String(r), label: r === 0 ? "الكل" : `${r}+` }))}
              value={String(filters.minRating)}
              onChange={(v) => setFilters((f) => ({ ...f, minRating: Number(v) }))}
            />
          </div>
          <div>
            <p className="text-body-sm mb-2 font-semibold text-ink">الترتيب</p>
            <PillTabs
              options={[
                { value: "relevance" as const, label: "الأنسب" },
                { value: "price-asc" as const, label: "السعر: الأقل" },
                { value: "price-desc" as const, label: "السعر: الأعلى" },
                { value: "rating" as const, label: "الأعلى تقييمًا" },
                { value: "orders" as const, label: "الأكثر طلبًا" },
              ]}
              value={filters.sort}
              onChange={(sort) => setFilters((f) => ({ ...f, sort }))}
            />
          </div>
        </div>
      )}

      <div className="px-5">
        {mode === "products" ? (
          products.length === 0 ? (
            <EmptyState icon={<Search size={24} />} title="ما فيه نتائج" body="جربي تغيير الفلاتر أو كلمة البحث." />
          ) : (
            <div className="flex flex-wrap gap-x-3.5 gap-y-5">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )
        ) : businesses.length === 0 ? (
          <EmptyState icon={<Search size={24} />} title="ما فيه نتائج" body="جربي تغيير الفلاتر أو كلمة البحث." />
        ) : (
          <div className="flex flex-wrap gap-3.5">
            {businesses.map((b) => (
              <BusinessCard key={b.id} business={b} className="w-full" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
