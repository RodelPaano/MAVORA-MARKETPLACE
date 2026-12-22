import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type {
  SellerReviewEntity,
  SellerReviewSummaryEntity,
} from "../entities/seller-review.entity";
import type { ISellerReviewRepository } from "../repositories/i-seller-review.repository";

function assertId(value: string, label: string): void {
  if (!isUuid(value)) throw ValidationError(`Invalid ${label}.`);
}

export class FetchSellerReviewsUseCase {
  constructor(private readonly repository: ISellerReviewRepository) {}

  execute(profileId: string): Promise<SellerReviewEntity[]> {
    assertId(profileId, "account");
    return this.repository.fetchReviewsForProfile(profileId);
  }
}

/** Build the rating summary for the seller review page. */
export function summarizeSellerReviews(
  reviews: SellerReviewEntity[],
): SellerReviewSummaryEntity {
  const counts = new Map<number, number>([
    [1, 0],
    [2, 0],
    [3, 0],
    [4, 0],
    [5, 0],
  ]);
  let sum = 0;
  for (const review of reviews) {
    const rating = Math.min(5, Math.max(1, Math.round(Number(review.rating))));
    counts.set(rating, (counts.get(rating) ?? 0) + 1);
    sum += rating;
  }
  const totalReviews = reviews.length;
  return {
    totalReviews,
    averageRating: totalReviews ? sum / totalReviews : 0,
    ratingCounts: [5, 4, 3, 2, 1].map((rating) => ({
      rating,
      count: counts.get(rating) ?? 0,
    })),
  };
}
