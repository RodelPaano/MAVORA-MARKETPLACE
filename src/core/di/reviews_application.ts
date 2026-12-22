import { commandBus, queryBus } from "./service_locator";
import { ReviewsDataSource } from "@/features/reviews/data/datasources/reviews-data-source";
import { ReviewsRepositoryImpl } from "@/features/reviews/data/repositories/reviews.repository.impl";
import {
  FetchPendingReviewsUseCase,
  FetchProductReviewsUseCase,
  SubmitProductReviewUseCase,
} from "@/features/reviews/domain/usecases/review-usecases";
import { SubmitProductReviewCommand } from "@/features/reviews/application/commands/review.command";
import { SubmitProductReviewHandler } from "@/features/reviews/application/commands/review.handler";
import {
  GetPendingReviewsQuery,
  GetProductReviewsQuery,
} from "@/features/reviews/application/queries/review.query";
import {
  GetPendingReviewsHandler,
  GetProductReviewsHandler,
} from "@/features/reviews/application/queries/review.handler";

export function setupReviewsApplication(): void {
  if (commandBus.has(SubmitProductReviewCommand)) return;
  const repository = new ReviewsRepositoryImpl(new ReviewsDataSource());

  commandBus.register(
    SubmitProductReviewCommand,
    new SubmitProductReviewHandler(
      new SubmitProductReviewUseCase(repository),
    ),
  );
  queryBus.register(
    GetProductReviewsQuery,
    new GetProductReviewsHandler(new FetchProductReviewsUseCase(repository)),
  );
  queryBus.register(
    GetPendingReviewsQuery,
    new GetPendingReviewsHandler(new FetchPendingReviewsUseCase(repository)),
  );
}
