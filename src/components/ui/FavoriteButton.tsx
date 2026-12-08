import { Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { useCustomersStore } from "../../store/customersStore";

export default function FavoriteButton({
  type,
  id,
  className = "",
  size = 15,
}: {
  type: "project" | "product";
  id: string;
  className?: string;
  size?: number;
}) {
  const navigate = useNavigate();
  const role = useAuthStore((s) => s.role);
  const currentCustomerId = useAuthStore((s) => s.currentCustomerId);
  const favoriteIds = useCustomersStore(
    (s) => s.customers.find((c) => c.id === currentCustomerId)?.[type === "project" ? "favoriteProjectIds" : "favoriteProductIds"]
  );
  const toggleFavoriteProject = useCustomersStore((s) => s.toggleFavoriteProject);
  const toggleFavoriteProduct = useCustomersStore((s) => s.toggleFavoriteProduct);

  const isFavorite = Boolean(favoriteIds?.includes(id));

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (role !== "customer" || !currentCustomerId) {
      navigate("/login");
      return;
    }
    if (type === "project") toggleFavoriteProject(currentCustomerId, id);
    else toggleFavoriteProduct(currentCustomerId, id);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isFavorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}
      className={`flex items-center justify-center rounded-full bg-white/90 text-ink shadow-card transition-transform active:scale-90 ${className}`}
    >
      <Heart size={size} fill={isFavorite ? "#c98a6b" : "none"} className={isFavorite ? "text-terracotta" : "text-ink"} />
    </button>
  );
}
