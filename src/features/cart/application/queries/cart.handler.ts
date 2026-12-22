import type { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import type { CustomerCartEntity } from "@/features/cart/domain/entities/cart.entity";
import type { FetchCartsUseCase } from "@/features/cart/domain/usecases/fetch-carts.usecase";
import type { GetCustomerCartsQuery } from "./cart.query";

export class GetCustomerCartsHandler
  implements IQueryHandler<GetCustomerCartsQuery, CustomerCartEntity[]>
{
  constructor(private readonly useCase: FetchCartsUseCase) {}
  handle(query: GetCustomerCartsQuery): Promise<CustomerCartEntity[]> {
    return this.useCase.execute(query.customerId);
  }
}
