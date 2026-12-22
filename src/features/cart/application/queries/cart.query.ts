import type { IQuery } from "@/core/cqrs/query/i_query";
import type { CustomerCartEntity } from "@/features/cart/domain/entities/cart.entity";

export class GetCustomerCartsQuery implements IQuery<CustomerCartEntity[]> {
  readonly __resultType?: CustomerCartEntity[];
  constructor(readonly customerId: string) {}
}
