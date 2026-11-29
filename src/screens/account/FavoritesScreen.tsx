import { useMemo, useState } from "react";
import { Heart } from "lucide-react";
import { useFavoritesStore } from "../../store/favoritesStore";
import { PRODUCTS, BUSINESSES } from "../../data/mock";
import ScreenHeader from "../../components/nav/ScreenHeader";
import StackScreen from "../../components/layout/StackScreen";
import PillTabs from "../../components/ui/PillTabs";
import ProductCard from "../../components/cards/ProductCard";
import BusinessCard from "../../components/cards/BusinessCard";
import EmptyState from "../../components/ui/EmptyState";

type Tab = "products" | "businesses";

export default function FavoritesScreen() {
  const productIds = useFavoritesStore((s) => s.productIds);
  const businessIds = useFavoritesStore((s) => s.businessIds);
  const [tab, setTab] = useState<Tab>("products");

  const favoriteProducts = useMemo(() => PRODUCTS.filter((p) => productIds.includes(p.id)), [productIds]);
  const favoriteBusinesses = useMemo(() => BUSINESSES.filter((b) => businessIds.includes(b.id)), [businessIds]);

  return (
    <StackScreen header={<ScreenHeader title="المفضلة" />}>
      <div className="flex flex-col gap-4 px-5 py-4">
        <PillTabs
          options={[
            { value: "products", label: `منتجات (${favoriteProducts.length})` },
            { value: "businesses", label: `متاجر (${favoriteBusinesses.length})` },
          ]}
          value={tab}
          onChange={setTab}
        />

        {tab === "products" ? (
          favoriteProducts.length === 0 ? (
            <EmptyState icon={<Heart size={26} />} title="لا توجد منتجات مفضلة" body="اضغطي على ♡ لحفظ منتجاتك المفضلة." />
          ) : (
            <div className="flex flex-wrap gap-3.5">
              {favoriteProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )
        ) : favoriteBusinesses.length === 0 ? (
          <EmptyState icon={<Heart size={26} />} title="لا توجد متاجر مفضلة" body="اضغطي على ♡ لحفظ متاجرك المفضلة." />
        ) : (
          <div className="flex flex-wrap gap-3.5">
            {favoriteBusinesses.map((b) => (
              <BusinessCard key={b.id} business={b} />
            ))}
          </div>
        )}
      </div>
    </StackScreen>
  );
}
