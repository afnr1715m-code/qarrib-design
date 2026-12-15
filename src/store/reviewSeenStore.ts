import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ReviewSeenState {
  /** reviewId -> the seller_replied_at timestamp she last saw. A later
   * sellerRepliedAt on the same review (an edited reply) counts as unseen
   * again. */
  seen: Record<string, string>;
  markSeen: (reviewId: string, repliedAt: string) => void;
}

export const useReviewSeenStore = create<ReviewSeenState>()(
  persist(
    (set, get) => ({
      seen: {},
      markSeen: (reviewId, repliedAt) => set({ seen: { ...get().seen, [reviewId]: repliedAt } }),
    }),
    { name: "qarrib.reviewRepliesSeen" }
  )
);
