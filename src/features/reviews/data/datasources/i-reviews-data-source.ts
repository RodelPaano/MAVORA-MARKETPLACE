import type { SubmitProductReviewInput } from "@/features/reviews/domain/inputs/review.inputs";
import type {
  PendingReviewOrderModel,
  ProductReviewModel,
} from "@/features/reviews/data/models/review.model";

export interface IReviewsDataSource {
  fetchProductReviews(productId: string): Promise<ProductReviewModel[]>;
  fetchPendingReviewOrders(
    customerId: string,
  ): Promise<PendingReviewOrderModel[]>;
  fetchReviewedOrderItemIds(customerId: string): Promise<string[]>;
  submitReview(input: SubmitProductReviewInput): Promise<ProductReviewModel>;
}
