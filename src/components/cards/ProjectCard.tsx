import { Link } from "react-router-dom";
import { MapPin, Truck, Store as StoreIcon, BadgeCheck } from "lucide-react";
import type { Project } from "../../types/domain";
import { useCategoriesStore } from "../../store/categoriesStore";
import { useReviewsStore, ZERO_RATING } from "../../store/reviewsStore";
import { arNum } from "../../lib/numerals";
import Badge from "../ui/Badge";
import InitialsAvatar from "../ui/InitialsAvatar";
import StarRating from "../ui/StarRating";
import FavoriteButton from "../ui/FavoriteButton";
import SafeImage from "../ui/SafeImage";

export default function ProjectCard({
  project,
  className = "w-56 shrink-0",
}: {
  project: Project;
  className?: string;
}) {
  const categoryLabel = useCategoriesStore((s) => s.categories.find((c) => c.id === project.category)?.label);
  const { average, count } = useReviewsStore((s) => s.projectRatings[project.id] ?? ZERO_RATING);

  return (
    <Link
      to={`/shop/${project.slug}`}
      className={`block overflow-hidden rounded-2xl bg-white shadow-card text-start ${className}`}
    >
      <div className="relative h-32 w-full overflow-hidden bg-warm-beige">
        <SafeImage src={project.coverImage} alt={`غلاف ${project.name}`} className="h-full w-full object-cover" loading="lazy" decoding="async" />
        <FavoriteButton type="project" id={project.id} className="absolute top-2 end-2 h-8 w-8" />
        <span className="absolute bottom-2 end-2">
          <Badge tone="dark" icon={project.deliveryOptions.delivery ? <Truck size={11} /> : <MapPin size={11} />}>
            {project.city}
          </Badge>
        </span>
      </div>
      <div className="p-3.5">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-warm-cream">
            {project.logoImage ? (
              <SafeImage src={project.logoImage} alt={`شعار ${project.name}`} className="h-full w-full object-cover" loading="lazy" decoding="async" />
            ) : (
              <InitialsAvatar name={project.name} className="h-full w-full text-caption" />
            )}
          </span>
          <p className="text-body truncate font-semibold text-ink">{project.name}</p>
          {project.maroofNumber && (
            <BadgeCheck size={17} className="shrink-0" fill="#0a6e3d" stroke="white" strokeWidth={2} aria-label="موثّق" />
          )}
        </div>
        <p className="text-caption mt-2 flex items-center gap-1 text-ink-muted">
          <StoreIcon size={11} /> {categoryLabel} · {project.city}
        </p>
        {count > 0 && (
          <div className="mt-1.5 flex items-center gap-1">
            <StarRating value={average} size={11} />
            <span className="text-caption text-ink-muted">({arNum(count)})</span>
          </div>
        )}
        <p className="text-caption mt-1 line-clamp-2 text-ink-muted">{project.description}</p>
      </div>
    </Link>
  );
}
