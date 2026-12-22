import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type {
  PendingReviewItemEntity,
  ProductReviewEntity,
} from "../entities/review.entity";
import type { SubmitProductReviewInput } from "../inputs/review.inputs";
import type { IReviewsRepository } from "../repositories/i-reviews.repository";

export const MAX_REVIEW_FEEDBACK_LENGTH = 1000;

export class FetchProductReviewsUseCase {
  constructor(private readonly repository: IReviewsRepository) {}

  execute(productId: string): Promise<ProductReviewEntity[]> {
    if (!isUuid(productId)) {
      throw ValidationError("Invalid product for reviews.");
    }
    return this.repository.fetchProductReviews(productId);
  }
}

export class FetchPendingReviewsUseCase {
  constructor(private readonly repository: IReviewsRepository) {}

  execute(customerId: string): Promise<PendingReviewItemEntity[]> {
    if (!isUuid(customerId)) {
      throw ValidationError("Invalid customer account.");
    }
    return this.repository.fetchPendingReviews(customerId);
  }
}

export class SubmitProductReviewUseCase {
  constructor(private readonly repository: IReviewsRepository) {}

  execute(input: SubmitProductReviewInput): Promise<ProductReviewEntity> {
    if (
      !isUuid(input.customerId) ||
      !isUuid(input.orderId) ||
      !isUuid(input.orderItemId) ||
      !isUuid(input.productId) ||
      !isUuid(input.businessId)
    ) {
      throw ValidationError("Invalid review request.");
    }

    const rating = Math.floor(Number(input.rating));
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      throw ValidationError("Choose a rating from 1 to 5 stars.");
    }

    const feedback = input.feedback?.trim() ?? "";
    if (feedback.length > MAX_REVIEW_FEEDBACK_LENGTH) {
      throw ValidationError("Keep your feedback under 1000 characters.");
    }

    return this.repository.submitReview({
      ...input,
      rating,
      feedback: feedback || null,
    });
  }
}
