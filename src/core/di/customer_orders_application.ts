import { commandBus, queryBus } from "./service_locator";
import { CustomerOrdersDataSource } from "@/features/orders/data/datasources/customer-orders-data-source";
import { CustomerOrdersRepositoryImpl } from "@/features/orders/data/repositories/customer-orders.repository.impl";
import {
  CancelCustomerOrderUseCase,
  FetchCustomerOrderUseCase,
  FetchCustomerOrdersUseCase,
} from "@/features/orders/domain/usecases/customer-order-usecases";
import { CancelCustomerOrderCommand } from "@/features/orders/application/commands/cancel-order.command";
import { CancelCustomerOrderHandler } from "@/features/orders/application/commands/cancel-order.handler";
import {
  GetCustomerOrderQuery,
  GetCustomerOrdersQuery,
} from "@/features/orders/application/queries/get-customer-orders.query";
import {
  GetCustomerOrderHandler,
  GetCustomerOrdersHandler,
} from "@/features/orders/application/queries/get-customer-orders.handler";

export function setupCustomerOrdersApplication(): void {
  if (commandBus.has(CancelCustomerOrderCommand)) return;
  const repository = new CustomerOrdersRepositoryImpl(new CustomerOrdersDataSource());
  commandBus.register(
    CancelCustomerOrderCommand,
    new CancelCustomerOrderHandler(new CancelCustomerOrderUseCase(repository)),
  );
  queryBus.register(
    GetCustomerOrdersQuery,
    new GetCustomerOrdersHandler(new FetchCustomerOrdersUseCase(repository)),
  );
  queryBus.register(
    GetCustomerOrderQuery,
    new GetCustomerOrderHandler(new FetchCustomerOrderUseCase(repository)),
  );
}
