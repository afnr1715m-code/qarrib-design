import { Link } from "react-router-dom";
import { Star, MapPin, Truck } from "lucide-react";
import type { Business } from "../../types/domain";
import Badge from "../ui/Badge";

const CATEGORY_LABEL: Record<Business["category"], string> = {
  "home-food": "مأكولات منزلية",
  sweets: "حلويات ومخبوزات",
  fashion: "أزياء",
  accessories: "إكسسوارات",
  perfume: "عطور وبخور",
  flowers: "ورد وهدايا",
  handmade: "أعمال يدوية",
  favors: "توزيعات ومناسبات",
  other: "أعمال منزلية أخرى",
};

export default function BusinessCard({ business, className = "" }: { business: Business; className?: string }) {
  return (
    <Link
      to={`/store/${business.id}`}
      className={`block w-56 shrink-0 overflow-hidden rounded-2xl bg-white shadow-card text-start ${className}`}
    >
      <div className="relative h-32 w-full overflow-hidden bg-warm-beige">
        <img src={business.coverImage} alt="" className="h-full w-full object-cover" loading="lazy" />
        {business.isNew && (
          <span className="absolute start-2 top-2">
            <Badge tone="terracotta">جديد</Badge>
          </span>
        )}
        <span className="absolute bottom-2 end-2">
          <Badge tone="dark" icon={business.shipping === "nationwide" ? <Truck size={11} /> : <MapPin size={11} />}>
            {business.shipping === "nationwide" ? "شحن للمملكة" : business.city}
          </Badge>
        </span>
      </div>
      <div className="p-3.5">
        <p className="text-body font-semibold text-ink line-clamp-1">{business.name}</p>
        <p className="text-caption mt-0.5 text-ink-muted">{CATEGORY_LABEL[business.category]} · {business.city}</p>
        <div className="mt-2 flex items-center gap-1 text-body-sm text-ink">
          <Star size={13} fill="#c98a6b" strokeWidth={0} />
          <span className="font-semibold">{business.rating}</span>
          <span className="text-caption text-ink-muted">({business.ratingCount})</span>
        </div>
      </div>
    </Link>
  );
}
