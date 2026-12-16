import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowRight, MapPin, Clock, Truck, Store as StoreIcon, Share2, AtSign, Send, Ghost, Flag, BadgeCheck } from "lucide-react";
import { MessageCircle } from "lucide-react";
import { useProjectsStore } from "../../store/projectsStore";
import { useProductsStore } from "../../store/productsStore";
import { useCategoriesStore } from "../../store/categoriesStore";
import { useReviewsStore, ZERO_RATING } from "../../store/reviewsStore";
import { useAuthStore } from "../../store/authStore";
import { useCustomersStore } from "../../store/customersStore";
import { buildWhatsAppLink, shopInquiryMessage } from "../../lib/whatsapp";
import { arNum } from "../../lib/numerals";
import { textMatches } from "../../lib/arabic";
import PillTabs from "../../components/ui/PillTabs";
import ProductCard from "../../components/cards/ProductCard";
import EmptyState from "../../components/ui/EmptyState";
import NotFoundScreen from "../NotFoundScreen";
import InitialsAvatar from "../../components/ui/InitialsAvatar";
import StarRating from "../../components/ui/StarRating";
import FavoriteButton from "../../components/ui/FavoriteButton";
import ReviewsSection from "../../components/reviews/ReviewsSection";
import SafeImage from "../../components/ui/SafeImage";
import ErrorState from "../../components/ui/ErrorState";
import { PageSkeleton } from "../../components/ui/Skeleton";
import useCatalogStatus from "../../hooks/useCatalogStatus";
import useSeo, { siteUrl } from "../../hooks/useSeo";

export default function ShopScreen() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const project = useProjectsStore((s) => s.projects.find((p) => p.slug === slug));
  const incrementStat = useProjectsStore((s) => s.incrementStat);
  const products = useProductsStore((s) => s.products);
  const categories = useCategoriesStore((s) => s.categories);
  const reviews = useReviewsStore((s) => (project ? s.projectReviews[project.id] : undefined)) ?? [];
  const { average, count } = useReviewsStore((s) => (project ? s.projectRatings[project.id] : undefined) ?? ZERO_RATING);
  const addProjectReview = useReviewsStore((s) => s.addProjectReview);
  const editProjectReview = useReviewsStore((s) => s.editProjectReview);
  const fetchProjectReviews = useReviewsStore((s) => s.fetchProjectReviews);
  const reviewsStatus = useReviewsStore((s) => (project ? s.projectReviewsStatus[project.id] : undefined));
  const { ready, failed, retry } = useCatalogStatus();
  const [shareNote, setShareNote] = useState("");
  const role = useAuthStore((s) => s.role);
  const currentCustomerId = useAuthStore((s) => s.currentCustomerId);
  const logContact = useCustomersStore((s) => s.logContact);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  useEffect(() => {
    if (project && project.status === "accepted") incrementStat(project.id, "visits");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.id]);

  useEffect(() => {
    if (project) fetchProjectReviews(project.id);
  }, [project?.id, fetchProjectReviews]);

  const shopProducts = useMemo(
    () => products.filter((p) => p.projectId === project?.id && !p.isHidden),
    [products, project]
  );

  const shopCategories = useMemo(() => {
    const ids = new Set(shopProducts.map((p) => p.category));
    return categories.filter((c) => ids.has(c.id));
  }, [shopProducts, categories]);

  const filteredProducts = useMemo(() => {
    return shopProducts.filter((p) => {
      if (query.trim() && !textMatches(query, p.name, p.description)) return false;
      if (category !== "all" && p.category !== category) return false;
      return true;
    });
  }, [shopProducts, query, category]);

  const isPublic = !!project && project.status === "accepted";
  useSeo({
    title: isPublic ? `${project!.name} | ${project!.city}` : "المتجر",
    description: isPublic ? project!.description || `منتجات ${project!.name} في ${project!.city} على قَرِّب.` : undefined,
    image: isPublic ? project!.coverImage || project!.logoImage : undefined,
    noindex: !isPublic,
    type: "profile",
    jsonLd: isPublic
      ? {
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: project!.name,
          description: project!.description,
          url: `${siteUrl()}/shop/${project!.slug}`,
          image: project!.coverImage?.startsWith("http") ? project!.coverImage : undefined,
          address: { "@type": "PostalAddress", addressLocality: project!.city, addressCountry: "SA" },
          ...(count > 0
            ? { aggregateRating: { "@type": "AggregateRating", ratingValue: Number(average.toFixed(1)), reviewCount: count } }
            : {}),
        }
      : undefined,
  });

  // While the catalog is still loading, a missing project means "not loaded
  // yet", not "doesn't exist" — show a placeholder instead of the 404 page.
  if (!project && failed) return <ErrorState onRetry={retry} />;
  if (!project && !ready) return <PageSkeleton />;
  if (!project || project.status !== "accepted") return <NotFoundScreen />;

  const shopUrl = typeof window !== "undefined" ? window.location.href : `https://qarrib.sa/shop/${project.slug}`;
  const waLink = buildWhatsAppLink(project.social.whatsappNumber, shopInquiryMessage(project.name, shopUrl));

  function handleWhatsAppClick() {
    incrementStat(project!.id, "whatsappClicks");
    if (role === "customer" && currentCustomerId) logContact("project", project!.id);
  }

  function handleShare() {
    if (navigator.share) {
      navigator.share({ title: project!.name, url: shopUrl }).catch(() => {});
    } else {
      navigator.clipboard
        ?.writeText(shopUrl)
        .then(() => setShareNote("تم نسخ رابط المتجر"))
        .catch(() => setShareNote("تعذّر نسخ الرابط، انسخه من شريط العنوان"));
      window.setTimeout(() => setShareNote(""), 2500);
    }
  }

  return (
    <div>
      <div className="border-b border-line bg-warm-cream">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-body-sm flex items-center gap-1.5 font-semibold text-ink"
          >
            <ArrowRight size={18} /> رجوع
          </button>
          <div className="flex items-center gap-3">
            <FavoriteButton type="project" id={project.id} className="h-8 w-8" />
            <button
              type="button"
              onClick={handleShare}
              className="text-body-sm flex items-center gap-1.5 font-semibold text-ink"
            >
              <Share2 size={16} /> مشاركة
            </button>
            {shareNote && (
              <span role="status" className="text-caption font-semibold text-deep-green">
                {shareNote}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="relative h-56 w-full overflow-hidden bg-warm-beige md:h-72">
        <SafeImage src={project.coverImage} alt={`غلاف ${project.name}`} fetchPriority="high" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/50 to-transparent" />
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="flex items-end gap-4 pt-4">
          <span className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-4 border-warm-cream bg-white shadow-card">
            {project.logoImage ? (
              <SafeImage src={project.logoImage} alt={`شعار ${project.name}`} className="h-full w-full object-cover" />
            ) : (
              <InitialsAvatar name={project.name} className="h-full w-full text-h1" />
            )}
          </span>
        </div>

        <div className="mt-3 flex flex-col gap-3 pb-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-h1 text-ink">{project.name}</h1>
              {project.maroofNumber && (
                <span className="text-caption flex items-center gap-1.5 rounded-full bg-deep-green px-2.5 py-1 font-semibold text-white">
                  <BadgeCheck size={14} fill="white" stroke="#0a6e3d" strokeWidth={2} /> موثّق
                </span>
              )}
            </div>
            {count > 0 && (
              <div className="mt-1 flex items-center gap-1.5">
                <StarRating value={average} />
                <span className="text-caption text-ink-muted">
                  {arNum(average)} ({arNum(count)} تقييم)
                </span>
              </div>
            )}
          </div>

          <a
            href={waLink}
            target="_blank"
            rel="noreferrer"
            onClick={handleWhatsAppClick}
            className="flex items-center justify-center gap-2 rounded-full bg-deep-green px-6 py-3.5 text-body font-bold text-white transition-transform active:scale-95 sm:w-fit"
          >
            <MessageCircle size={19} /> تواصل عبر واتساب
          </a>

          <p className="text-body-sm whitespace-pre-line text-ink-muted">{project.description}</p>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-caption flex items-center gap-1 rounded-full bg-warm-beige px-3 py-1.5 font-semibold text-ink">
              <MapPin size={12} /> {project.city}
            </span>
            {project.workingHoursLabel && (
              <span className="text-caption flex items-center gap-1 rounded-full bg-warm-beige px-3 py-1.5 font-semibold text-ink">
                <Clock size={12} /> {project.workingHoursLabel}
              </span>
            )}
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

          {(project.social.instagram || project.social.tiktok || project.social.snapchat) && (
            <div className="flex flex-wrap items-center gap-2">
              {project.social.instagram && (
                <a
                  href={`https://instagram.com/${project.social.instagram}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-caption flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-2 font-semibold text-ink transition-colors hover:border-deep-green hover:text-deep-green"
                >
                  <AtSign size={15} /> إنستقرام
                </a>
              )}
              {project.social.tiktok && (
                <a
                  href={`https://tiktok.com/@${project.social.tiktok}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-caption flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-2 font-semibold text-ink transition-colors hover:border-deep-green hover:text-deep-green"
                >
                  <Send size={15} /> تيك توك
                </a>
              )}
              {project.social.snapchat && (
                <a
                  href={`https://snapchat.com/add/${project.social.snapchat}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-caption flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-2 font-semibold text-ink transition-colors hover:border-deep-green hover:text-deep-green"
                >
                  <Ghost size={15} /> سناب شات
                </a>
              )}
            </div>
          )}

          <Link
            to={`/report?project=${project.slug}`}
            className="text-caption flex w-fit items-center gap-1 font-semibold text-ink-muted hover:text-terracotta"
          >
            <Flag size={12} /> الإبلاغ عن هذا المتجر
          </Link>
        </div>

        {shopCategories.length > 1 && (
          <div className="pb-4">
            <PillTabs
              options={[{ value: "all", label: "الكل" }, ...shopCategories.map((c) => ({ value: c.id, label: c.label }))]}
              value={category}
              onChange={setCategory}
            />
          </div>
        )}

        <div className="pb-4">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث داخل منتجات هذا المتجر"
            className="text-body-sm w-full max-w-sm rounded-full border border-line bg-white px-4 py-2.5 outline-none focus:border-primary-green"
          />
        </div>

        <div className="pb-10">
          {filteredProducts.length === 0 ? (
            <EmptyState icon={<StoreIcon size={26} />} title="لا توجد منتجات مطابقة" />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>

        <div className="pb-12">
          <ReviewsSection
            reviews={reviews}
            status={reviewsStatus}
            onRetry={() => fetchProjectReviews(project.id)}
            onSubmit={(input) => addProjectReview(project.id, input)}
            onEdit={(reviewId, input) => editProjectReview(project.id, reviewId, input)}
          />
        </div>
      </div>
    </div>
  );
}
