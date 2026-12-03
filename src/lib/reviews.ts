import type { Review } from "../types/domain";

/** Combines seeded (mock) reviews with user-submitted ones, newest-first. */
export function mergeReviews(userSubmitted: Review[] | undefined, seeded: Review[]): Review[] {
  return [...(userSubmitted ?? []), ...seeded];
}

export function averageRating(reviews: Review[]): { average: number; count: number } {
  if (reviews.length === 0) return { average: 0, count: 0 };
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  return { average: Math.round((sum / reviews.length) * 10) / 10, count: reviews.length };
}
