import { useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowRight, Heart, Star, ChevronLeft } from "lucide-react";
import { PRODUCTS } from "../../data/mock";
import ImageGallery from "../../components/product/ImageGallery";
import VariantPicker from "../../components/product/VariantPicker";
import SpecsTable from "../../components/product/SpecsTable";
import ProductCartBar from "../../components/product/ProductCartBar";
import ProductCard from "../../components/cards/ProductCard";
import ReviewCard from "../../components/reviews/ReviewCard";
import EmptyState from "../../components/ui/EmptyState";
import { useCartStore } from "../../store/cartStore";
import { useFavoritesStore } from "../../store/favoritesStore";
import { useReviewsStore } from "../../store/reviewsStore";
import { mergeReviews } from "../../lib/reviews";
import NotFoundScreen from "../NotFoundScreen";

export default function ProductDetailScreen() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const product = PRODUCTS.find((p) => p.id === productId);

  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [added, setAdded] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const isFavorite = useFavoritesStore((s) => (product ? s.isProductFavorite(product.id) : false));
  const toggleFavorite = useFavoritesStore((s) => s.toggleProduct);
  const userReviews = useReviewsStore((s) => (product ? s.byProduct[product.id] : undefined));
  const reviews = useMemo(() => mergeReviews(userReviews, product?.reviews ?? []), [userReviews, product]);

  const similar = useMemo(
    () => (product ? PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 6) : []),
    [product]
  );

  if (!product) return <NotFoundScreen />;

  const hasDiscount = Boolean(product.compareAtPrice && product.compareAtPrice > product.price);

  function handleAdd() {
    addItem({ product: product!, quantity, note: note || undefined, variantSelections: selections });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  }

  return (
    <div className="flex h-full flex-col">
      <div className="scrollbar-none flex-1 overflow-y-auto pb-6">
        <div className="relative">
          <ImageGallery images={product.images} />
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
            onClick={() => toggleFavorite(product.id)}
            aria-label={isFavorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}
            className="absolute start-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-card"
          >
            <Heart size={17} strokeWidth={1.75} fill={isFavorite ? "#c98a6b" : "none"} className={isFavorite ? "text-terracotta" : "text-ink"} />
          </button>
        </div>

        <div className="px-5 pt-4">
          <h1 className="text-h1 text-ink">{product.name}</h1>
          <Link to={`/store/${product.businessId}`} className="text-body-sm mt-1 flex items-center gap-1 text-deep-green">
            {product.businessName}
            <ChevronLeft size={14} />
          </Link>

          <div className="mt-3 flex items-center gap-2">
            <span className="text-display font-extrabold text-deep-green">{product.price} ر.س</span>
            {hasDiscount && <span className="text-body text-ink-muted/70 line-through">{product.compareAtPrice} ر.س</span>}
            <span className="mx-1 flex items-center gap-1 text-body-sm text-ink-muted">
              <Star size={13} fill="#c98a6b" strokeWidth={0} />
              {product.rating} ({product.ratingCount})
            </span>
          </div>

          <p className="text-body-sm mt-4 leading-relaxed text-ink">{product.description}</p>

          {(product.localEtaLabel || product.prepTimeLabel) && (
            <p className="text-body-sm mt-3 text-deep-green">
              {product.prepTimeLabel} {product.localEtaLabel ? `· ${product.localEtaLabel}` : ""}
            </p>
          )}

          {product.variants?.map((group) => (
            <div key={group.label} className="mt-5">
              <VariantPicker
                group={group}
                value={selections[group.label]}
                onChange={(option) => setSelections((s) => ({ ...s, [group.label]: option }))}
              />
            </div>
          ))}

          <label className="mt-5 block">
            <span className="text-body-sm font-semibold text-ink">ملاحظات على الطلب (اختياري)</span>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="أي تفاصيل إضافية تحبين توضحينها للبائع..."
              className="text-body-sm mt-2 w-full resize-none rounded-2xl border border-line bg-white p-3 text-ink outline-none focus:border-primary-green"
            />
          </label>

          {product.specs && (
            <div className="mt-5">
              <h2 className="text-h3 mb-2 text-ink">المواصفات</h2>
              <SpecsTable specs={product.specs} />
            </div>
          )}

          <div className="mt-6">
            <h2 className="text-h2 text-ink">التقييمات</h2>
            <div className="mt-3 flex flex-col gap-2.5">
              {reviews.length === 0 ? (
                <EmptyState icon={<Star size={22} />} title="لا توجد تقييمات بعد" />
              ) : (
                reviews.map((r) => <ReviewCard key={r.id} review={r} />)
              )}
            </div>
          </div>

          {similar.length > 0 && (
            <div className="mt-6">
              <h2 className="text-h2 mb-3 text-ink">منتجات مشابهة</h2>
              <div className="scrollbar-none -mx-5 flex gap-3.5 overflow-x-auto px-5">
                {similar.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-line bg-white p-4 shadow-float">
        <ProductCartBar price={product.price} quantity={quantity} onQuantityChange={setQuantity} onAdd={handleAdd} added={added} />
      </div>
    </div>
  );
}
