import type { IQuery } from "@/core/cqrs/query/i_query";
import type {
  CustomerOrderDetailEntity,
  CustomerOrderEntity,
} from "@/features/orders/domain/entities/customer-order.entity";

export class GetCustomerOrdersQuery implements IQuery<CustomerOrderEntity[]> {
  readonly __resultType?: CustomerOrderEntity[];
  constructor(readonly customerId: string) {}
}

export class GetCustomerOrderQuery
  implements IQuery<CustomerOrderDetailEntity | null>
{
  readonly __resultType?: CustomerOrderDetailEntity | null;
  constructor(
    readonly customerId: string,
    readonly orderId: string,
  ) {}
}
