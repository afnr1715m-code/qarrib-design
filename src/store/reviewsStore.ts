import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Review } from "../types/domain";
import { makeId } from "../lib/id";

type NewReview = Omit<Review, "id" | "date">;

interface ReviewsState {
  byBusiness: Record<string, Review[]>;
  byProduct: Record<string, Review[]>;
  addBusinessReview: (businessId: string, review: NewReview) => void;
  addProductReview: (productId: string, review: NewReview) => void;
}

/** Only the user-submitted reviews live here — merge with each item's static
 * seeded `reviews` array in the component via `lib/reviews.ts` helpers, never
 * inside a Zustand selector (a selector that builds a new array every call
 * makes useSyncExternalStore think the snapshot changed every render). */
export const useReviewsStore = create<ReviewsState>()(
  persist(
    (set, get) => ({
      byBusiness: {},
      byProduct: {},

      addBusinessReview: (businessId, review) => {
        const entry: Review = { ...review, id: makeId("rv"), date: new Date().toISOString().slice(0, 10) };
        set({
          byBusiness: { ...get().byBusiness, [businessId]: [entry, ...(get().byBusiness[businessId] ?? [])] },
        });
      },

      addProductReview: (productId, review) => {
        const entry: Review = { ...review, id: makeId("rv"), date: new Date().toISOString().slice(0, 10) };
        set({
          byProduct: { ...get().byProduct, [productId]: [entry, ...(get().byProduct[productId] ?? [])] },
        });
      },
    }),
    { name: "qarrib.reviews" }
  )
);
