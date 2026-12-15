import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, Share2, MessageCircle, Truck, Store as StoreIcon } from "lucide-react";
import { useProjectsStore } from "../../store/projectsStore";
import { useProductsStore } from "../../store/productsStore";
import { useReviewsStore, ZERO_RATING } from "../../store/reviewsStore";
import { useAuthStore } from "../../store/authStore";
import { useCustomersStore } from "../../store/customersStore";
import { buildWhatsAppLink, productInquiryMessage } from "../../lib/whatsapp";
import { hasDiscount, discountPercent } from "../../lib/price";
import { arNum } from "../../lib/numerals";
import ImageGallery from "../../components/product/ImageGallery";
import VariantPicker from "../../components/product/VariantPicker";
import ProductCard from "../../components/cards/ProductCard";
import NotFoundScreen from "../NotFoundScreen";
import StarRating from "../../components/ui/StarRating";
import FavoriteButton from "../../components/ui/FavoriteButton";
import ReviewsSection from "../../components/reviews/ReviewsSection";

export default function ProductDetailScreen() {
  const { slug, productId } = useParams<{ slug: string; productId: string }>();
  const navigate = useNavigate();
  const project = useProjectsStore((s) => s.projects.find((p) => p.slug === slug));
  const incrementProjectStat = useProjectsStore((s) => s.incrementStat);
  const products = useProductsStore((s) => s.products);
  const incrementViewCount = useProductsStore((s) => s.incrementViewCount);
  const product = products.find((p) => p.id === productId);
  const reviews = useReviewsStore((s) => (product ? s.productReviews[product.id] : undefined)) ?? [];
  const { average, count } = useReviewsStore((s) => (product ? s.productRatings[product.id] : undefined) ?? ZERO_RATING);
  const addProductReview = useReviewsStore((s) => s.addProductReview);
  const editProductReview = useReviewsStore((s) => s.editProductReview);
  const fetchProductReviews = useReviewsStore((s) => s.fetchProductReviews);
  const role = useAuthStore((s) => s.role);
  const currentCustomerId = useAuthStore((s) => s.currentCustomerId);
  const logContact = useCustomersStore((s) => s.logContact);
  const [selections, setSelections] = useState<Record<string, string>>({});

  useEffect(() => {
    if (product) incrementViewCount(product.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  useEffect(() => {
    if (product) fetchProductReviews(product.id);
  }, [product?.id, fetchProductReviews]);

  const similar = useMemo(
    () => (product ? products.filter((p) => p.projectId === product.projectId && p.id !== product.id && !p.isHidden) : []),
    [products, product]
  );

  if (!project || project.status !== "accepted" || !product || product.projectId !== project.id) {
    return <NotFoundScreen />;
  }

  const productUrl = typeof window !== "undefined" ? window.location.href : "";
  const selectionsSuffix = Object.values(selections).join(" · ");
  const waLink = buildWhatsAppLink(
    project.social.whatsappNumber,
    productInquiryMessage(selectionsSuffix ? `${product.name} (${selectionsSuffix})` : product.name, productUrl)
  );

  function handleShare() {
    if (navigator.share) {
      navigator.share({ title: product!.name, url: productUrl }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(productUrl);
    }
  }

  function handleWhatsAppClick() {
    incrementProjectStat(project!.id, "whatsappClicks");
    if (role === "customer" && currentCustomerId) logContact("product", product!.id);
  }

  return (
    <div className="pb-28">
      <div className="border-b border-line bg-warm-cream">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 md:px-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-body-sm flex items-center gap-1.5 font-semibold text-ink"
          >
            <ArrowRight size={18} /> رجوع
          </button>
          <div className="flex items-center gap-3">
            <FavoriteButton type="product" id={product.id} className="h-8 w-8" />
            <button
              type="button"
              onClick={handleShare}
              className="text-body-sm flex items-center gap-1.5 font-semibold text-ink"
            >
              <Share2 size={16} /> مشاركة
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 pt-4 md:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <ImageGallery images={product.images} />
          </div>

          <div className="flex flex-col gap-4 pb-6">
            <div>
              <h1 className="text-h1 text-ink">{product.name}</h1>
              <Link
                to={`/shop/${project.slug}`}
                className="text-body-sm mt-1 flex w-fit items-center gap-1 text-deep-green"
              >
                {project.name}
                <ChevronLeft size={14} />
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {hasDiscount(product) ? (
                <div className="flex items-center gap-2">
                  <p className="text-display font-extrabold text-deep-green">{arNum(product.salePrice!)} ر.س</p>
                  <p className="text-body text-ink-muted line-through">{arNum(product.price!)} ر.س</p>
                  <span className="text-caption rounded-full bg-terracotta px-2 py-0.5 font-bold text-white">
                    خصم {arNum(discountPercent(product))}٪
                  </span>
                </div>
              ) : (
                <p className="text-display font-extrabold text-deep-green">
                  {product.price != null ? `${arNum(product.price)} ر.س` : "السعر عند التواصل"}
                </p>
              )}
              {count > 0 && (
                <div className="flex items-center gap-1.5">
                  <StarRating value={average} />
                  <span className="text-caption text-ink-muted">
                    {arNum(average)} ({arNum(count)})
                  </span>
                </div>
              )}
            </div>

            {product.availability === "unavailable" && (
              <span className="text-caption w-fit rounded-full bg-terracotta-soft/40 px-3 py-1 font-semibold text-terracotta">
                غير متوفر حاليًا
              </span>
            )}

            <p className="text-body-sm leading-relaxed text-ink-muted">{product.description}</p>

            {product.prepTimeLabel && <p className="text-body-sm text-deep-green">{product.prepTimeLabel}</p>}

            <div className="flex flex-wrap items-center gap-2">
              {project.deliveryOptions.delivery && (
                <span className="text-caption flex items-center gap-1 rounded-full bg-light-sage/60 px-3 py-1.5 font-semibold text-deep-green">
                  <Truck size={12} /> توصيل متاح
                </span>
              )}
              {project.deliveryOptions.pickup && (
                <span className="text-caption flex items-center gap-1 rounded-full bg-light-sage/60 px-3 py-1.5 font-semibold text-deep-green">
                  <StoreIcon size={12} /> استلام متاح
                </span>
              )}
            </div>

            {product.variants?.map((group) => (
              <VariantPicker
                key={group.label}
                group={group}
                value={selections[group.label]}
                onChange={(option) => setSelections((s) => ({ ...s, [group.label]: option }))}
              />
            ))}

            <a
              href={waLink}
              target="_blank"
              rel="noreferrer"
              onClick={handleWhatsAppClick}
              className="mt-2 hidden items-center justify-center gap-2 rounded-full bg-deep-green px-6 py-3.5 text-body-sm font-bold text-white transition-transform active:scale-95 md:flex"
            >
              <MessageCircle size={17} /> اطلب عبر واتساب
            </a>
          </div>
        </div>

        {similar.length > 0 && (
          <div className="mt-10">
            <h2 className="text-h2 mb-3 text-ink">منتجات أخرى من نفس المشروع</h2>
            <div className="scrollbar-none flex gap-4 overflow-x-auto pb-1">
              {similar.map((p) => (
                <div key={p.id} className="w-40 shrink-0">
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10">
          <ReviewsSection
            reviews={reviews}
            onSubmit={(input) => addProductReview(product.id, input)}
            onEdit={(reviewId, input) => editProductReview(product.id, reviewId, input)}
          />
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white p-3 shadow-float md:hidden">
        <a
          href={waLink}
          target="_blank"
          rel="noreferrer"
          onClick={handleWhatsAppClick}
          className="flex items-center justify-center gap-2 rounded-full bg-deep-green py-3.5 text-body-sm font-bold text-white transition-transform active:scale-95"
        >
          <MessageCircle size={17} /> اطلب عبر واتساب
        </a>
      </div>
    </div>
  );
}
