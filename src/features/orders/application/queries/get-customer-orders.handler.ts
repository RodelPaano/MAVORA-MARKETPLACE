import type { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import type {
  CustomerOrderDetailEntity,
  CustomerOrderEntity,
} from "@/features/orders/domain/entities/customer-order.entity";
import type {
  FetchCustomerOrderUseCase,
  FetchCustomerOrdersUseCase,
} from "@/features/orders/domain/usecases/customer-order-usecases";
import type {
  GetCustomerOrderQuery,
  GetCustomerOrdersQuery,
} from "./get-customer-orders.query";

export class GetCustomerOrdersHandler
  implements IQueryHandler<GetCustomerOrdersQuery, CustomerOrderEntity[]>
{
  constructor(private readonly useCase: FetchCustomerOrdersUseCase) {}
  handle(query: GetCustomerOrdersQuery): Promise<CustomerOrderEntity[]> {
    return this.useCase.execute(query.customerId);
  }
}

export class GetCustomerOrderHandler
  implements IQueryHandler<GetCustomerOrderQuery, CustomerOrderDetailEntity | null>
{
  constructor(private readonly useCase: FetchCustomerOrderUseCase) {}
  handle(query: GetCustomerOrderQuery): Promise<CustomerOrderDetailEntity | null> {
    return this.useCase.execute(query.customerId, query.orderId);
  }
}
