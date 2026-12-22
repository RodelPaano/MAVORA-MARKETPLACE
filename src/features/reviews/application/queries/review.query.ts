import type { IQuery } from "@/core/cqrs/query/i_query";
import type {
  PendingReviewItemEntity,
  ProductReviewEntity,
} from "@/features/reviews/domain/entities/review.entity";

export class GetProductReviewsQuery
  implements IQuery<ProductReviewEntity[]>
{
  readonly __resultType?: ProductReviewEntity[];
  constructor(readonly productId: string) {}
}

export class GetPendingReviewsQuery
  implements IQuery<PendingReviewItemEntity[]>
{
  readonly __resultType?: PendingReviewItemEntity[];
  constructor(readonly customerId: string) {}
}
