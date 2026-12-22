import type { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import type {
  PendingReviewItemEntity,
  ProductReviewEntity,
} from "@/features/reviews/domain/entities/review.entity";
import type {
  FetchPendingReviewsUseCase,
  FetchProductReviewsUseCase,
} from "@/features/reviews/domain/usecases/review-usecases";
import type {
  GetPendingReviewsQuery,
  GetProductReviewsQuery,
} from "./review.query";

export class GetProductReviewsHandler
  implements IQueryHandler<GetProductReviewsQuery, ProductReviewEntity[]>
{
  constructor(private readonly useCase: FetchProductReviewsUseCase) {}
  handle(query: GetProductReviewsQuery): Promise<ProductReviewEntity[]> {
    return this.useCase.execute(query.productId);
  }
}

export class GetPendingReviewsHandler
  implements
    IQueryHandler<GetPendingReviewsQuery, PendingReviewItemEntity[]>
{
  constructor(private readonly useCase: FetchPendingReviewsUseCase) {}
  handle(query: GetPendingReviewsQuery): Promise<PendingReviewItemEntity[]> {
    return this.useCase.execute(query.customerId);
  }
}
