import type { Review } from "../types/domain";

export function mergeReviews(userSubmitted: Review[] | undefined, seeded: Review[]): Review[] {
  return [...(userSubmitted ?? []), ...seeded];
}
