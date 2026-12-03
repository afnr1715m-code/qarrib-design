import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Review } from "../types/domain";
import { makeId } from "../lib/id";

type NewReview = Omit<Review, "id" | "date">;

interface ReviewsState {
  byProject: Record<string, Review[]>;
  byProduct: Record<string, Review[]>;
  addProjectReview: (projectId: string, review: NewReview) => void;
  addProductReview: (productId: string, review: NewReview) => void;
}

/** Only user-submitted reviews live here — merge with each item's static
 * seeded `reviews` (from mockSeed.ts) in the component via `lib/reviews.ts`,
 * never inside a Zustand selector (a selector that builds a new array on
 * every call makes useSyncExternalStore think the snapshot changed every
 * render, causing an infinite re-render loop). */
export const useReviewsStore = create<ReviewsState>()(
  persist(
    (set, get) => ({
      byProject: {},
      byProduct: {},

      addProjectReview: (projectId, review) => {
        const entry: Review = { ...review, id: makeId("rv"), date: new Date().toISOString().slice(0, 10) };
        set({ byProject: { ...get().byProject, [projectId]: [entry, ...(get().byProject[projectId] ?? [])] } });
      },

      addProductReview: (productId, review) => {
        const entry: Review = { ...review, id: makeId("rv"), date: new Date().toISOString().slice(0, 10) };
        set({ byProduct: { ...get().byProduct, [productId]: [entry, ...(get().byProduct[productId] ?? [])] } });
      },
    }),
    { name: "qarrib.reviews" }
  )
);
