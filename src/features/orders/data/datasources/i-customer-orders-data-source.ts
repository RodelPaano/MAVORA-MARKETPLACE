import type {
  CustomerOrder,
  CustomerOrderDetail,
} from "@/features/orders/data/models/customer-order.model";

/** Customer order storage contract. */
export interface ICustomerOrdersDataSource {
  fetchOrders(customerId: string): Promise<CustomerOrder[]>;
  fetchOrder(
    customerId: string,
    orderId: string,
  ): Promise<CustomerOrderDetail | null>;
  cancelOrder(orderId: string): Promise<void>;
}
