import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type {
  CustomerOrderDetailEntity,
  CustomerOrderEntity,
} from "../entities/customer-order.entity";
import type { ICustomerOrdersRepository } from "../repositories/i-customer-orders.repository";

export class FetchCustomerOrdersUseCase {
  constructor(private readonly repository: ICustomerOrdersRepository) {}
  execute(customerId: string): Promise<CustomerOrderEntity[]> {
    if (!isUuid(customerId)) throw ValidationError("Invalid customer account.");
    return this.repository.fetchOrders(customerId);
  }
}

export class FetchCustomerOrderUseCase {
  constructor(private readonly repository: ICustomerOrdersRepository) {}
  execute(
    customerId: string,
    orderId: string,
  ): Promise<CustomerOrderDetailEntity | null> {
    if (!isUuid(customerId)) throw ValidationError("Invalid customer account.");
    if (!isUuid(orderId)) throw ValidationError("Invalid order.");
    return this.repository.fetchOrder(customerId, orderId);
  }
}

export class CancelCustomerOrderUseCase {
  constructor(private readonly repository: ICustomerOrdersRepository) {}
  async execute(orderId: string): Promise<void> {
    if (!isUuid(orderId)) throw ValidationError("Invalid order.");
    await this.repository.cancelOrder(orderId);
  }
}
