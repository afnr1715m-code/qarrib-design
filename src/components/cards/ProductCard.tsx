import { useMemo } from "react";
import { Link } from "react-router-dom";
import type { Product } from "../../types/domain";
import { useProjectsStore } from "../../store/projectsStore";
import { useReviewsStore } from "../../store/reviewsStore";
import { mergeReviews, averageRating } from "../../lib/reviews";
import { MOCK_PRODUCT_REVIEWS } from "../../data/mockSeed";
import { hasDiscount, discountPercent } from "../../lib/price";
import { arNum } from "../../lib/numerals";
import StarRating from "../ui/StarRating";
import FavoriteButton from "../ui/FavoriteButton";

export default function ProductCard({ product, className = "" }: { product: Product; className?: string }) {
  const project = useProjectsStore((s) => s.projects.find((p) => p.id === product.projectId));
  const userReviews = useReviewsStore((s) => s.byProduct[product.id]);
  const { average, count } = useMemo(
    () => averageRating(mergeReviews(userReviews, MOCK_PRODUCT_REVIEWS[product.id] ?? [])),
    [userReviews, product.id]
  );
  const href = useMemo(
    () => (project ? `/shop/${project.slug}/product/${product.id}` : "#"),
    [project, product.id]
  );

  return (
    <div className={className}>
      <Link to={href} className="block">
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-warm-beige">
          <img src={product.images[0]} alt="" className="h-full w-full object-cover" loading="lazy" />
          {product.availability === "unavailable" && (
            <span className="absolute inset-0 flex items-center justify-center bg-ink/50 text-caption font-bold text-white">
              غير متوفر حاليًا
            </span>
          )}
          {hasDiscount(product) && (
            <span className="absolute top-2 start-2 rounded-full bg-terracotta px-2 py-0.5 text-caption font-bold text-white">
              خصم {arNum(discountPercent(product))}٪
            </span>
          )}
          <FavoriteButton type="product" id={product.id} className="absolute top-2 end-2 h-7 w-7" size={13} />
        </div>
      </Link>
      <Link to={href} className="mt-2.5 block">
        <p className="text-body-sm truncate font-semibold text-ink">{product.name}</p>
        {project && <p className="text-caption truncate text-ink-muted">{project.name}</p>}
        {count > 0 && (
          <div className="mt-1 flex items-center gap-1">
            <StarRating value={average} size={11} />
            <span className="text-caption text-ink-muted">({arNum(count)})</span>
          </div>
        )}
        {hasDiscount(product) ? (
          <p className="mt-1 flex items-center gap-1.5">
            <span className="text-body-sm font-extrabold text-deep-green">{arNum(product.salePrice!)} ر.س</span>
            <span className="text-caption text-ink-muted line-through">{arNum(product.price!)} ر.س</span>
          </p>
        ) : (
          <p className="text-body-sm mt-1 font-extrabold text-deep-green">
            {product.price != null ? `${arNum(product.price)} ر.س` : "السعر عند التواصل"}
          </p>
        )}
      </Link>
    </div>
  );
}
