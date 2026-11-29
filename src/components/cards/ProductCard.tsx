import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { Heart, Star, Truck, Clock, Plus, Check } from "lucide-react";
import type { Product } from "../../types/domain";
import Badge from "../ui/Badge";
import { useCartStore } from "../../store/cartStore";
import { useFavoritesStore } from "../../store/favoritesStore";
import { useUiStore } from "../../store/uiStore";

export default function ProductCard({ product, className = "" }: { product: Product; className?: string }) {
  const hasDiscount = Boolean(product.compareAtPrice && product.compareAtPrice > product.price);
  const [added, setAdded] = useState(false);
  const timeoutRef = useRef<number | undefined>(undefined);

  const addItem = useCartStore((s) => s.addItem);
  const isFavorite = useFavoritesStore((s) => s.isProductFavorite(product.id));
  const toggleFavorite = useFavoritesStore((s) => s.toggleProduct);
  const openQuickView = useUiStore((s) => s.openQuickView);

  useEffect(() => () => window.clearTimeout(timeoutRef.current), []);

  function handleQuickAdd(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (product.customizable) {
      openQuickView(product.id);
      return;
    }
    setAdded(true);
    addItem({ product });
    window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setAdded(false), 1400);
  }

  const etaOrShipping =
    product.shipping === "local"
      ? product.localEtaLabel ?? product.city
      : product.shipping === "nationwide"
        ? "الشحن خلال ١-٣ أيام"
        : "توصيل محلي أو شحن";

  return (
    <div className={`w-40 shrink-0 text-start ${className}`}>
      <div className="relative h-40 w-40 overflow-hidden rounded-2xl bg-warm-beige">
        <Link to={`/product/${product.id}`} className="block h-full w-full">
          <img src={product.image} alt="" className="h-full w-full object-cover" loading="lazy" />
        </Link>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(product.id);
          }}
          aria-label={isFavorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}
          className="absolute end-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink backdrop-blur-sm transition-transform active:scale-90"
        >
          <Heart
            size={16}
            strokeWidth={1.75}
            fill={isFavorite ? "#c98a6b" : "none"}
            className={isFavorite ? "text-terracotta" : "text-ink"}
          />
        </button>

        <button
          type="button"
          onClick={handleQuickAdd}
          aria-label={product.customizable ? "عرض خيارات التخصيص" : "إضافة سريعة للسلة"}
          className={`absolute bottom-2 end-2 flex h-8 w-8 items-center justify-center rounded-full shadow-card transition-all duration-200 active:scale-90 ${
            added ? "bg-deep-green text-white" : "bg-white text-deep-green"
          }`}
        >
          {added ? <Check size={16} strokeWidth={2.25} /> : <Plus size={16} strokeWidth={2.25} />}
        </button>

        {hasDiscount && (
          <span className="absolute start-2 top-2">
            <Badge tone="terracotta">خصم</Badge>
          </span>
        )}
      </div>

      <Link to={`/product/${product.id}`} className="block">
        <p className="text-body-sm mt-2.5 line-clamp-1 font-semibold text-ink">{product.name}</p>
        <p className="text-caption mt-0.5 line-clamp-1 text-ink-muted">{product.businessName}</p>
        <p className="text-caption mt-1 flex items-center gap-1 text-deep-green">
          {product.shipping === "local" ? <Clock size={11} /> : <Truck size={11} />}
          <span className="truncate">{etaOrShipping}</span>
        </p>

        <div className="mt-1.5 flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-body font-extrabold text-deep-green">{product.price} ر.س</span>
            {hasDiscount && (
              <span className="text-caption text-ink-muted/70 line-through">{product.compareAtPrice} ر.س</span>
            )}
          </div>
          <div className="flex items-center gap-0.5 text-caption text-ink-muted">
            <Star size={12} fill="#c98a6b" strokeWidth={0} />
            {product.rating}
          </div>
        </div>
      </Link>
    </div>
  );
}
