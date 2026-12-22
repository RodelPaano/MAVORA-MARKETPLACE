import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type { ProductReviewEntity } from "@/features/reviews/domain/entities/review.entity";
import type { SubmitProductReviewUseCase } from "@/features/reviews/domain/usecases/review-usecases";
import type { SubmitProductReviewCommand } from "./review.command";

export class SubmitProductReviewHandler
  implements ICommandHandler<SubmitProductReviewCommand, ProductReviewEntity>
{
  constructor(private readonly useCase: SubmitProductReviewUseCase) {}
  handle(command: SubmitProductReviewCommand): Promise<ProductReviewEntity> {
    return this.useCase.execute(command.input);
  }
}
