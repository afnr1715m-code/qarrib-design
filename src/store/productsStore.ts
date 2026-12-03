import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "../types/domain";
import { makeId } from "../lib/id";
import { PRODUCTS } from "../data/mock";

type NewProduct = Omit<Product, "id" | "viewCount" | "createdAt" | "sortOrder">;

interface ProductsState {
  products: Product[];
  addProduct: (input: NewProduct) => string;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  removeProduct: (id: string) => void;
  toggleHidden: (id: string) => void;
  incrementViewCount: (id: string) => void;
}

export const useProductsStore = create<ProductsState>()(
  persist(
    (set, get) => ({
      products: PRODUCTS,

      addProduct: (input) => {
        const id = makeId("prod");
        const siblingCount = get().products.filter((p) => p.projectId === input.projectId).length;
        const product: Product = {
          ...input,
          id,
          viewCount: 0,
          createdAt: new Date().toISOString().slice(0, 10),
          sortOrder: siblingCount,
        };
        set({ products: [...get().products, product] });
        return id;
      },

      updateProduct: (id, patch) =>
        set({ products: get().products.map((p) => (p.id === id ? { ...p, ...patch } : p)) }),

      removeProduct: (id) => set({ products: get().products.filter((p) => p.id !== id) }),

      toggleHidden: (id) =>
        set({ products: get().products.map((p) => (p.id === id ? { ...p, isHidden: !p.isHidden } : p)) }),

      incrementViewCount: (id) =>
        set({ products: get().products.map((p) => (p.id === id ? { ...p, viewCount: p.viewCount + 1 } : p)) }),
    }),
    { name: "qarrib.products" }
  )
);
