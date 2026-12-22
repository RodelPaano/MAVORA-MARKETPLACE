import type {
  CustomerOrderDetailEntity,
  CustomerOrderEntity,
} from "../entities/customer-order.entity";

export interface ICustomerOrdersRepository {
  fetchOrders(customerId: string): Promise<CustomerOrderEntity[]>;
  fetchOrder(
    customerId: string,
    orderId: string,
  ): Promise<CustomerOrderDetailEntity | null>;
  cancelOrder(orderId: string): Promise<void>;
}
