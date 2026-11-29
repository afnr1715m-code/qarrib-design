import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import TopBar from "../../components/nav/TopBar";
import SearchBar from "../../components/ui/SearchBar";
import PromoCarousel from "../../components/PromoCarousel";
import SectionHeader from "../../components/ui/SectionHeader";
import CategoryTile from "../../components/cards/CategoryTile";
import BusinessCard from "../../components/cards/BusinessCard";
import ProductCard from "../../components/cards/ProductCard";
import { CATEGORIES, BUSINESSES, PRODUCTS } from "../../data/mock";

const featuredBusinesses = BUSINESSES.filter((b) => b.rating >= 4.8);
const newBusinesses = BUSINESSES.filter((b) => b.isNew);
const nationwideProducts = PRODUCTS.filter((p) => p.shipping !== "local");
const popularProducts = [...PRODUCTS].sort((a, b) => b.orderCount - a.orderCount).slice(0, 6);
const discoveryProducts = [...PRODUCTS].reverse().slice(0, 6);

// Mock-only: no real auth/history exists in this prototype, so every visit
// is treated as a first-time visit per the brief rather than faking
// personalization data that doesn't exist yet.
const HAS_BROWSING_HISTORY = false;

function HScroll({ children }: { children: ReactNode }) {
  return <div className="scrollbar-none flex gap-3.5 overflow-x-auto px-5 pb-1">{children}</div>;
}

export default function HomeScreen() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-full flex-col gap-6 pb-6 pt-2">
      <TopBar city="الرياض" />

      <div className="px-5">
        <SearchBar />
      </div>

      <PromoCarousel />

      <section className="flex flex-col gap-3">
        <SectionHeader title="تسوّق حسب الفئة" />
        <HScroll>
          {CATEGORIES.map((c) => (
            <CategoryTile key={c.id} category={c} onClick={() => navigate(`/explore?category=${c.id}`)} />
          ))}
        </HScroll>
      </section>

      <section className="flex flex-col gap-3">
        <SectionHeader
          title="أعمال منزلية مميزة"
          subtitle="الأعلى تقييمًا هذا الأسبوع"
          onSeeAll={() => navigate("/explore?mode=stores")}
        />
        <HScroll>
          {featuredBusinesses.map((b) => (
            <BusinessCard key={b.id} business={b} />
          ))}
        </HScroll>
      </section>

      <section className="flex flex-col gap-3">
        <SectionHeader title="الأكثر طلبًا بالقرب منك" onSeeAll={() => navigate("/explore?sort=orders")} />
        <HScroll>
          {popularProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </HScroll>
      </section>

      {newBusinesses.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionHeader
            title="انضمت حديثًا"
            subtitle="رحبي بأحدث المتاجر المنزلية"
            onSeeAll={() => navigate("/explore?mode=stores&sort=new")}
          />
          <HScroll>
            {newBusinesses.map((b) => (
              <BusinessCard key={b.id} business={b} />
            ))}
          </HScroll>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <SectionHeader
          title="يصل لكل مناطق المملكة"
          subtitle="منتجات متاحة للشحن خارج مدينتك"
          onSeeAll={() => navigate("/explore?shipping=nationwide")}
        />
        <HScroll>
          {nationwideProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </HScroll>
      </section>

      <section className="flex flex-col gap-3">
        <div className="px-5">
          <div className="flex items-center gap-1.5">
            <Sparkles size={16} className="text-terracotta" strokeWidth={1.75} />
            <h2 className="text-h2 text-ink">{HAS_BROWSING_HISTORY ? "اخترنا لك" : "اكتشف منتجات مميزة"}</h2>
          </div>
          <p className="text-body-sm mt-0.5 text-ink-muted">
            {HAS_BROWSING_HISTORY ? "بناءً على تصفحك الأخير" : "تشكيلة مختارة بعناية من أفضل متاجرنا"}
          </p>
        </div>
        <HScroll>
          {discoveryProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </HScroll>
      </section>
    </div>
  );
}
