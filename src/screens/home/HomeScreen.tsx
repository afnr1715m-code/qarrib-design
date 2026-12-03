import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ChevronDown, ChevronLeft, UserPlus, MessageCircleMore, Store } from "lucide-react";
import { useProjectsStore } from "../../store/projectsStore";
import { useProductsStore } from "../../store/productsStore";
import { useCategoriesStore } from "../../store/categoriesStore";
import { getMainCategories } from "../../lib/categoryHierarchy";
import { useCitiesStore } from "../../store/citiesStore";
import { usePreferencesStore } from "../../store/preferencesStore";
import SectionHeader from "../../components/ui/SectionHeader";
import CategoryTile from "../../components/cards/CategoryTile";
import ProjectCard from "../../components/cards/ProjectCard";
import ProductCard from "../../components/cards/ProductCard";
import PromoCarousel from "../../components/PromoCarousel";
import Button from "../../components/ui/Button";
import bannerHero from "../../assets/photos/banner-hero.jpg";

export default function HomeScreen() {
  const navigate = useNavigate();
  const projects = useProjectsStore((s) => s.projects);
  const products = useProductsStore((s) => s.products);
  const categories = useCategoriesStore((s) => s.categories);
  const cities = useCitiesStore((s) => s.cities);
  const selectedCity = usePreferencesStore((s) => s.selectedCity);
  const setSelectedCity = usePreferencesStore((s) => s.setSelectedCity);

  const [query, setQuery] = useState("");
  const [heroCity, setHeroCity] = useState(selectedCity ?? "");

  const mainCategories = useMemo(() => getMainCategories(categories), [categories]);
  const accepted = useMemo(() => projects.filter((p) => p.status === "accepted"), [projects]);
  const featured = useMemo(() => accepted.filter((p) => p.isFeatured), [accepted]);
  const nearYou = useMemo(
    () => (selectedCity ? accepted.filter((p) => p.city === selectedCity) : []),
    [accepted, selectedCity]
  );
  const newlyJoined = useMemo(
    () => [...accepted].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt)).slice(0, 8),
    [accepted]
  );
  const selectedProducts = useMemo(() => {
    const acceptedIds = new Set(accepted.map((p) => p.id));
    return [...products]
      .filter((p) => acceptedIds.has(p.projectId) && !p.isHidden && p.availability === "available")
      .sort((a, b) => b.viewCount - a.viewCount)
      .slice(0, 8);
  }, [products, accepted]);

  const cityGroups = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of accepted) counts.set(p.city, (counts.get(p.city) ?? 0) + 1);
    return cities.filter((c) => counts.has(c)).map((c) => ({ city: c, count: counts.get(c)! }));
  }, [accepted, cities]);

  function handleHeroSearch() {
    const params = new URLSearchParams();
    if (query.trim()) params.set("query", query.trim());
    if (heroCity) params.set("city", heroCity);
    navigate(`/explore?${params.toString()}`);
  }

  return (
    <div className="flex flex-col gap-14 pb-16 md:gap-20">
      {/* Hero */}
      <section className="relative overflow-hidden bg-deep-green">
        <img src={bannerHero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-deep-green/70 via-deep-green/85 to-deep-green" />
        <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-16 text-center md:px-8 md:py-24">
          <h1 className="font-ar text-h1 md:text-display max-w-xl text-white">مشاريع محلية، أقرب إليك</h1>
          <p className="text-body-sm md:text-body max-w-lg text-white/85">
            اكتشف أجمل المنتجات من الأسر المنتجة والمشاريع المنزلية في جميع أنحاء المملكة، وتواصل معهم مباشرة.
          </p>

          <div className="mt-2 flex w-full max-w-xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-float sm:flex-row">
            <div className="flex flex-1 items-center gap-2 rounded-xl px-3 py-2.5">
              <Search size={18} className="shrink-0 text-ink-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleHeroSearch()}
                placeholder="ابحثي عن منتج أو مشروع..."
                className="text-body-sm w-full bg-transparent text-ink outline-none placeholder:text-ink-muted"
              />
            </div>
            <div className="relative flex items-center gap-1.5 rounded-xl border-t border-line px-3 py-2.5 sm:border-s sm:border-t-0">
              <select
                value={heroCity}
                onChange={(e) => setHeroCity(e.target.value)}
                className="text-body-sm w-28 appearance-none bg-transparent text-ink outline-none"
              >
                <option value="">كل المدن</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="pointer-events-none text-ink-muted" />
            </div>
            <Button variant="primary" size="md" onClick={handleHeroSearch} className="sm:px-6">
              اكتشف المشاريع
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-14 px-4 md:gap-20 md:px-8">
        {/* Categories */}
        <section>
          <SectionHeader title="تسوّقي حسب الفئة" />
          <div className="mt-4 flex flex-wrap gap-4 md:gap-6">
            {mainCategories.map((c) => (
              <CategoryTile key={c.id} category={c} onClick={() => navigate(`/category/${c.id}`)} />
            ))}
          </div>
        </section>

        <PromoCarousel />

        {featured.length > 0 && (
          <section>
            <SectionHeader title="مشاريع مميزة" onSeeAll={() => navigate("/explore?sort=featured")} />
            <div className="scrollbar-none mt-4 flex gap-4 overflow-x-auto pb-1">
              {featured.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </section>
        )}

        <section>
          <SectionHeader
            title="مشاريع بالقرب منك"
            subtitle={selectedCity ? `في ${selectedCity}` : "اختاري مدينتك لرؤية أقرب المشاريع إليك"}
          />
          {nearYou.length > 0 ? (
            <div className="scrollbar-none mt-4 flex gap-4 overflow-x-auto pb-1">
              {nearYou.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              {cities.slice(0, 8).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedCity(c)}
                  className="text-body-sm rounded-full border border-line bg-white px-4 py-1.5 font-semibold text-ink transition-colors hover:border-primary-green"
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </section>

        <section>
          <SectionHeader title="انضمت حديثًا" onSeeAll={() => navigate("/explore?sort=newest")} />
          <div className="scrollbar-none mt-4 flex gap-4 overflow-x-auto pb-1">
            {newlyJoined.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </section>

        <section>
          <SectionHeader title="منتجات مختارة" onSeeAll={() => navigate("/explore?mode=products")} />
          <div className="mt-4 flex flex-wrap gap-4">
            {selectedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>

        <section>
          <SectionHeader title="استكشف حسب المدينة" />
          <div className="mt-4 flex flex-wrap gap-2.5">
            {cityGroups.map(({ city, count }) => (
              <button
                key={city}
                type="button"
                onClick={() => navigate(`/explore?city=${encodeURIComponent(city)}`)}
                className="text-body-sm flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 font-semibold text-ink transition-colors hover:border-primary-green"
              >
                {city}
                <span className="text-caption text-ink-muted">({count})</span>
              </button>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="rounded-3xl bg-light-sage/30 p-6 md:p-10">
          <SectionHeader title="كيف تطلبين من قَرِّب؟" />
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {[
              { icon: Search, title: "استكشفي", body: "تصفّحي آلاف المشاريع والمنتجات المحلية حسب المدينة والتصنيف." },
              { icon: Store, title: "تعرّفي على المشروع", body: "ادخلي صفحة المتجر وشوفي المنتجات والتفاصيل والتقييمات." },
              { icon: MessageCircleMore, title: "تواصلي مباشرة", body: "أرسلي رسالة واتساب جاهزة لصاحب المشروع واتفقوا على التفاصيل." },
            ].map((step) => (
              <div key={step.title} className="flex flex-col items-center gap-2 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-deep-green shadow-card">
                  <step.icon size={22} />
                </span>
                <p className="text-h3 text-ink">{step.title}</p>
                <p className="text-body-sm text-ink-muted">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Seller recruitment CTA */}
        <section className="flex flex-col items-center gap-4 rounded-3xl bg-deep-green px-6 py-12 text-center md:px-10">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/15 text-white">
            <UserPlus size={24} />
          </span>
          <p className="text-h2 md:text-display text-white">مشروعك يستحق أن يُكتشف</p>
          <p className="text-body-sm md:text-body max-w-md text-white/85">
            أنشئ صفحتك الخاصة، واعرض منتجاتك، وشارك رابط مشروعك مع عملائك بكل سهولة.
          </p>
          <Button variant="secondary" size="lg" onClick={() => navigate("/join")} icon={<ChevronLeft size={16} />}>
            أنشئ متجرك مجانًا
          </Button>
        </section>
      </div>
    </div>
  );
}
