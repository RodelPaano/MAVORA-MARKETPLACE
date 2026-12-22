import type { IReviewsDataSource } from "@/features/reviews/data/datasources/i-reviews-data-source";
import {
  mapPendingReviewOrderModelToEntities,
  mapProductReviewModelToEntity,
} from "@/features/reviews/data/mapper/review.mapper";
import type {
  PendingReviewItemEntity,
  ProductReviewEntity,
} from "@/features/reviews/domain/entities/review.entity";
import type { SubmitProductReviewInput } from "@/features/reviews/domain/inputs/review.inputs";
import type { IReviewsRepository } from "@/features/reviews/domain/repositories/i-reviews.repository";

export class ReviewsRepositoryImpl implements IReviewsRepository {
  constructor(private readonly dataSource: IReviewsDataSource) {}

  async fetchProductReviews(productId: string): Promise<ProductReviewEntity[]> {
    const models = await this.dataSource.fetchProductReviews(productId);
    return models.map(mapProductReviewModelToEntity);
  }

  async fetchPendingReviews(
    customerId: string,
  ): Promise<PendingReviewItemEntity[]> {
    const [orders, reviewedIds] = await Promise.all([
      this.dataSource.fetchPendingReviewOrders(customerId),
      this.dataSource.fetchReviewedOrderItemIds(customerId),
    ]);
    const reviewed = new Set(reviewedIds);
    return orders.flatMap((order) =>
      mapPendingReviewOrderModelToEntities(order, reviewed),
    );
  }

  async submitReview(
    input: SubmitProductReviewInput,
  ): Promise<ProductReviewEntity> {
    const model = await this.dataSource.submitReview(input);
    return mapProductReviewModelToEntity(model);
  }
}
