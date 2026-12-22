import type { ICommand } from "@/core/cqrs/command/i_command";
import type { ProductReviewEntity } from "@/features/reviews/domain/entities/review.entity";
import type { SubmitProductReviewInput } from "@/features/reviews/domain/inputs/review.inputs";

export class SubmitProductReviewCommand
  implements ICommand<ProductReviewEntity>
{
  readonly __resultType?: ProductReviewEntity;
  constructor(readonly input: SubmitProductReviewInput) {}
}
