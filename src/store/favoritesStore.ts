import { create } from "zustand";
import { persist } from "zustand/middleware";

interface FavoritesState {
  productIds: string[];
  businessIds: string[];
  toggleProduct: (id: string) => void;
  toggleBusiness: (id: string) => void;
  isProductFavorite: (id: string) => boolean;
  isBusinessFavorite: (id: string) => boolean;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      productIds: [],
      businessIds: [],
      toggleProduct: (id) =>
        set({
          productIds: get().productIds.includes(id)
            ? get().productIds.filter((p) => p !== id)
            : [...get().productIds, id],
        }),
      toggleBusiness: (id) =>
        set({
          businessIds: get().businessIds.includes(id)
            ? get().businessIds.filter((b) => b !== id)
            : [...get().businessIds, id],
        }),
      isProductFavorite: (id) => get().productIds.includes(id),
      isBusinessFavorite: (id) => get().businessIds.includes(id),
    }),
    { name: "qarrib.favorites" }
  )
);
