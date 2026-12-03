import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Category } from "../types/domain";
import { makeId } from "../lib/id";
import { CATEGORIES } from "../data/mock";

interface CategoriesState {
  categories: Category[];
  addCategory: (input: Omit<Category, "id">) => void;
  updateCategory: (id: string, patch: Partial<Omit<Category, "id">>) => void;
  removeCategory: (id: string) => void;
}

export const useCategoriesStore = create<CategoriesState>()(
  persist(
    (set, get) => ({
      categories: CATEGORIES,

      addCategory: (input) => set({ categories: [...get().categories, { ...input, id: makeId("cat") }] }),

      updateCategory: (id, patch) =>
        set({ categories: get().categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) }),

      removeCategory: (id) => set({ categories: get().categories.filter((c) => c.id !== id) }),
    }),
    { name: "qarrib.categories" }
  )
);
