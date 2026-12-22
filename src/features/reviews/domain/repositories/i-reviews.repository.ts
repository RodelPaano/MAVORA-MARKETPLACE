import type {
  PendingReviewItemEntity,
  ProductReviewEntity,
} from "../entities/review.entity";
import type { SubmitProductReviewInput } from "../inputs/review.inputs";

export interface IReviewsRepository {
  fetchProductReviews(productId: string): Promise<ProductReviewEntity[]>;
  fetchPendingReviews(customerId: string): Promise<PendingReviewItemEntity[]>;
  submitReview(input: SubmitProductReviewInput): Promise<ProductReviewEntity>;
}
