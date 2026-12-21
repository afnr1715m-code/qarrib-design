import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ChevronLeft, UserPlus, MessageCircleMore, Store } from "lucide-react";
import { useProjectsStore } from "../../store/projectsStore";
import { useProductsStore } from "../../store/productsStore";
import { useCategoriesStore } from "../../store/categoriesStore";
import { getMainCategories } from "../../lib/categoryHierarchy";
import { usePreferencesStore } from "../../store/preferencesStore";
import CityMenu from "../../components/CityMenu";
import SectionHeader from "../../components/ui/SectionHeader";
import CategoryTile from "../../components/cards/CategoryTile";
import ProjectCard from "../../components/cards/ProjectCard";
import ProductCard from "../../components/cards/ProductCard";
import PromoCarousel from "../../components/PromoCarousel";
import Button from "../../components/ui/Button";
import ErrorState from "../../components/ui/ErrorState";
import { ProductCardSkeleton, ProjectCardSkeleton } from "../../components/ui/Skeleton";
import useCatalogStatus from "../../hooks/useCatalogStatus";
import useSeo, { DEFAULT_DESCRIPTION, siteUrl } from "../../hooks/useSeo";
import bannerHero from "../../assets/photos/banner-hero.jpg";

export default function HomeScreen() {
  const navigate = useNavigate();
  const projects = useProjectsStore((s) => s.projects);
  const products = useProductsStore((s) => s.products);
  const categories = useCategoriesStore((s) => s.categories);
  const selectedCity = usePreferencesStore((s) => s.selectedCity);

  const [query, setQuery] = useState("");
  const { ready, failed, retry } = useCatalogStatus();

  useSeo({
    description: DEFAULT_DESCRIPTION,
    canonicalPath: "/",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "قَرِّب",
        url: `${siteUrl()}/`,
        inLanguage: "ar",
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl()}/explore?query={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "قَرِّب",
        url: `${siteUrl()}/`,
        logo: `${siteUrl()}/og-image.jpg`,
        description: DEFAULT_DESCRIPTION,
        areaServed: { "@type": "Country", name: "المملكة العربية السعودية" },
      },
    ],
  });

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

  function handleHeroSearch() {
    const params = new URLSearchParams();
    if (query.trim()) params.set("query", query.trim());
    if (selectedCity) params.set("city", selectedCity);
    navigate(`/explore?${params.toString()}`);
  }

  return (
    <div className="flex flex-col gap-14 pb-16 md:gap-20">
      {/* Hero */}
      <section className="relative overflow-hidden bg-deep-green">
        <img src={bannerHero} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover opacity-30" />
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
                placeholder="ابحث عن منتج أو مشروع..."
                aria-label="ابحث عن منتج أو مشروع"
                enterKeyHint="search"
                className="text-body-sm w-full bg-transparent text-ink outline-none placeholder:text-ink-muted"
              />
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border-t border-line px-3 py-2.5 sm:border-s sm:border-t-0">
              <CityMenu />
            </div>
            <Button variant="primary" size="md" onClick={handleHeroSearch} className="sm:px-6">
              استكشف
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-14 px-4 md:gap-20 md:px-8">
        {/* Categories */}
        <section>
          <SectionHeader title="تصفّح حسب الفئة" />
          {/* Below 1024px: the original wrapping row. From 1024px: an even grid
              that spans the content width, so tiles no longer cluster on one side. */}
          <div className="mt-4 flex flex-wrap gap-4 md:gap-6 lg:grid lg:grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] lg:justify-items-center lg:gap-8 lg:px-5">
            {mainCategories.map((c) => (
              <CategoryTile key={c.id} category={c} fillOnDesktop onClick={() => navigate(`/category/${c.id}`)} />
            ))}
          </div>
        </section>

        <PromoCarousel />

        {featured.length > 0 && (
          <section>
            <SectionHeader title="مشاريع مميزة" onSeeAll={() => navigate("/explore?mode=projects&sort=featured")} />
            <div className="scrollbar-none mt-4 flex gap-3 overflow-x-auto pb-1 md:gap-4">
              {featured.map((p) => (
                <ProjectCard key={p.id} project={p} compactOnMobile />
              ))}
            </div>
          </section>
        )}

        {selectedCity && nearYou.length > 0 && (
          <section>
            <SectionHeader title="مشاريع بالقرب منك" subtitle={`في ${selectedCity}`} />
            <div className="scrollbar-none mt-4 flex gap-3 overflow-x-auto pb-1 md:gap-4">
              {nearYou.map((p) => (
                <ProjectCard key={p.id} project={p} compactOnMobile />
              ))}
            </div>
          </section>
        )}

        {failed && <ErrorState onRetry={retry} />}

        <section>
          <SectionHeader title="انضمت حديثًا" onSeeAll={() => navigate("/explore?mode=projects&sort=newest")} />
          <div className="scrollbar-none mt-4 flex gap-3 overflow-x-auto pb-1 md:gap-4">
            {ready
              ? newlyJoined.map((p) => <ProjectCard key={p.id} project={p} compactOnMobile />)
              : !failed && Array.from({ length: 4 }, (_, i) => <ProjectCardSkeleton key={i} compactOnMobile />)}
          </div>
        </section>

        <section>
          <SectionHeader title="منتجات مختارة" onSeeAll={() => navigate("/explore?mode=products")} />
          <div className="mt-4 grid grid-cols-3 gap-3 md:grid-cols-4 md:gap-4">
            {ready
              ? selectedProducts.map((p) => <ProductCard key={p.id} product={p} />)
              : !failed && Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        </section>

        {/* How it works */}
        <section className="rounded-3xl bg-light-sage/30 p-6 md:p-10">
          <SectionHeader title="كيف تطلب من قَرِّب؟" />
          <div className="mt-6 flex flex-col gap-4 sm:grid sm:grid-cols-3 sm:gap-6">
            {[
              { icon: Search, title: "استكشف", body: "اكتشف المشاريع والمنتجات المحلية حسب المدينة والتصنيف." },
              { icon: Store, title: "تعرّف على المشروع", body: "ادخل صفحة المتجر وشوف المنتجات والتفاصيل والتقييمات." },
              { icon: MessageCircleMore, title: "تواصل مباشرة", body: "أرسل رسالة واتساب جاهزة لصاحب المشروع واتفقوا على التفاصيل." },
            ].map((step) => (
              <div key={step.title} className="flex items-center gap-3 text-start sm:flex-col sm:items-center sm:gap-2 sm:text-center">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-deep-green shadow-card sm:h-14 sm:w-14">
                  <step.icon size={18} className="sm:hidden" />
                  <step.icon size={22} className="hidden sm:block" />
                </span>
                <div>
                  <p className="text-body font-semibold text-ink sm:text-h3">{step.title}</p>
                  <p className="text-caption text-ink-muted sm:text-body-sm">{step.body}</p>
                </div>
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
