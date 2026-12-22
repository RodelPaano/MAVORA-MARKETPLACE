import { ReviewsDataSource } from "@/features/reviews/data/datasources/reviews-data-source";
import { ReviewsRepositoryImpl } from "@/features/reviews/data/repositories/reviews.repository.impl";
import type {
  PendingReviewItemEntity,
  ProductReviewEntity,
} from "@/features/reviews/domain/entities/review.entity";
import type { SubmitProductReviewInput } from "@/features/reviews/domain/inputs/review.inputs";
import {
  FetchPendingReviewsUseCase,
  FetchProductReviewsUseCase,
  SubmitProductReviewUseCase,
} from "@/features/reviews/domain/usecases/review-usecases";

export type {
  PendingReviewItemEntity,
  ProductReviewEntity,
} from "@/features/reviews/domain/entities/review.entity";
export type { SubmitProductReviewInput } from "@/features/reviews/domain/inputs/review.inputs";

const repository = new ReviewsRepositoryImpl(new ReviewsDataSource());
const fetchProductReviews = new FetchProductReviewsUseCase(repository);
const fetchPendingReviews = new FetchPendingReviewsUseCase(repository);
const submitReview = new SubmitProductReviewUseCase(repository);

export function getProductReviews(
  productId: string,
): Promise<ProductReviewEntity[]> {
  return fetchProductReviews.execute(productId);
}

export function getPendingReviews(
  customerId: string,
): Promise<PendingReviewItemEntity[]> {
  return fetchPendingReviews.execute(customerId);
}

export function submitProductReview(
  input: SubmitProductReviewInput,
): Promise<ProductReviewEntity> {
  return submitReview.execute(input);
}
