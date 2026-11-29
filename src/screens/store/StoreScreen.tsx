import { useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowRight, Star, MapPin, Clock, Heart, Truck } from "lucide-react";
import { BUSINESSES, PRODUCTS, CATEGORIES } from "../../data/mock";
import { useFavoritesStore } from "../../store/favoritesStore";
import { useReviewsStore } from "../../store/reviewsStore";
import { mergeReviews } from "../../lib/reviews";
import PillTabs from "../../components/ui/PillTabs";
import ProductCard from "../../components/cards/ProductCard";
import ReviewCard from "../../components/reviews/ReviewCard";
import EmptyState from "../../components/ui/EmptyState";
import NotFoundScreen from "../NotFoundScreen";
import type { CategoryId } from "../../types/domain";

export default function StoreScreen() {
  const { businessId } = useParams();
  const navigate = useNavigate();
  const business = BUSINESSES.find((b) => b.id === businessId);
  const [activeCategory, setActiveCategory] = useState<CategoryId | "all">("all");

  const isFavorite = useFavoritesStore((s) => (business ? s.isBusinessFavorite(business.id) : false));
  const toggleFavorite = useFavoritesStore((s) => s.toggleBusiness);
  const userReviews = useReviewsStore((s) => (business ? s.byBusiness[business.id] : undefined));
  const reviews = useMemo(() => mergeReviews(userReviews, business?.reviews ?? []), [userReviews, business]);

  const storeProducts = useMemo(
    () => PRODUCTS.filter((p) => p.businessId === business?.id),
    [business?.id]
  );
  const storeCategories = useMemo(
    () => CATEGORIES.filter((c) => storeProducts.some((p) => p.category === c.id)),
    [storeProducts]
  );
  const visibleProducts =
    activeCategory === "all" ? storeProducts : storeProducts.filter((p) => p.category === activeCategory);

  if (!business) return <NotFoundScreen />;

  return (
    <div className="scrollbar-none h-full overflow-y-auto pb-8">
      <div className="relative h-44 w-full bg-warm-beige">
        <img src={business.coverImage} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="رجوع"
          className="absolute end-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink shadow-card"
        >
          <ArrowRight size={18} strokeWidth={2} />
        </button>
        <button
          type="button"
          onClick={() => toggleFavorite(business.id)}
          aria-label={isFavorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}
          className="absolute start-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-card"
        >
          <Heart size={17} strokeWidth={1.75} fill={isFavorite ? "#c98a6b" : "none"} className={isFavorite ? "text-terracotta" : "text-ink"} />
        </button>
        <img
          src={business.logoImage}
          alt=""
          className="absolute -bottom-7 start-5 h-16 w-16 rounded-2xl border-4 border-warm-cream object-cover shadow-card"
        />
      </div>

      <div className="px-5 pt-10">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-h1 text-ink">{business.name}</h1>
            <p className="text-body-sm mt-1 flex items-center gap-1.5 text-ink-muted">
              <MapPin size={13} /> {business.city}
            </p>
          </div>
          <span
            className={`text-caption shrink-0 rounded-full px-2.5 py-1 font-bold ${
              business.isOpenNow ? "bg-light-sage/60 text-deep-green" : "bg-warm-beige text-ink-muted"
            }`}
          >
            {business.isOpenNow ? "مفتوح الآن" : "مغلق الآن"}
          </span>
        </div>

        <p className="text-body-sm mt-3 text-ink">{business.description}</p>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-body-sm text-ink">
          <span className="flex items-center gap-1">
            <Star size={14} fill="#c98a6b" strokeWidth={0} />
            <span className="font-bold">{business.rating}</span>
            <span className="text-caption text-ink-muted">({business.ratingCount} تقييم)</span>
          </span>
          <span className="flex items-center gap-1.5 text-ink-muted">
            <Clock size={13} /> {business.prepTimeLabel}
          </span>
          <span className="flex items-center gap-1.5 text-ink-muted">
            {business.shipping === "nationwide" ? <Truck size={13} /> : <MapPin size={13} />}
            {business.shipping === "local" && "توصيل محلي فقط"}
            {business.shipping === "nationwide" && "شحن لكل المملكة"}
            {business.shipping === "both" && "توصيل محلي وشحن"}
          </span>
        </div>

        {storeCategories.length > 1 && (
          <div className="mt-5">
            <PillTabs
              options={[{ value: "all" as const, label: "الكل" }, ...storeCategories.map((c) => ({ value: c.id, label: c.label }))]}
              value={activeCategory}
              onChange={setActiveCategory}
            />
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-x-3.5 gap-y-5">
          {visibleProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        <div className="mt-8">
          <h2 className="text-h2 text-ink">تقييمات العملاء</h2>
          <div className="mt-3 flex flex-col gap-2.5">
            {reviews.length === 0 ? (
              <EmptyState icon={<Star size={22} />} title="لا توجد تقييمات بعد" />
            ) : (
              reviews.map((r) => <ReviewCard key={r.id} review={r} />)
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
