import type { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import type { CheckoutDetailsEntity } from "@/features/cart/domain/entities/checkout.entity";
import type { FetchCheckoutDetailsUseCase } from "@/features/cart/domain/usecases/checkout-usecases";
import type { GetCheckoutDetailsQuery } from "./checkout.query";

export class GetCheckoutDetailsHandler
  implements IQueryHandler<GetCheckoutDetailsQuery, CheckoutDetailsEntity>
{
  constructor(private readonly useCase: FetchCheckoutDetailsUseCase) {}
  handle(query: GetCheckoutDetailsQuery): Promise<CheckoutDetailsEntity> {
    return this.useCase.execute(query.input);
  }
}
