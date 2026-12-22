import { CustomerOrdersDataSource } from "@/features/orders/data/datasources/customer-orders-data-source";
import { CustomerOrdersRepositoryImpl } from "@/features/orders/data/repositories/customer-orders.repository.impl";
import {
  mapCustomerOrderDetailEntityToPresentation,
  mapCustomerOrderEntityToPresentation,
} from "@/features/orders/data/mapper/customer-order.mapper";
import type {
  CustomerOrder,
  CustomerOrderDetail,
} from "@/features/orders/data/models/customer-order.model";
import {
  CancelCustomerOrderUseCase,
  FetchCustomerOrderUseCase,
  FetchCustomerOrdersUseCase,
} from "@/features/orders/domain/usecases/customer-order-usecases";

export type { CustomerOrder, CustomerOrderDetail } from "@/features/orders/data/models/customer-order.model";
export {
  ORDER_LIST_CATEGORIES,
  ORDER_LIST_SORTS,
  countOrdersByCategory,
  filterAndSortOrderList,
  orderListCategory,
  type OrderListCategory,
  type OrderListSort,
} from "@/features/orders/domain/usecases/order-list";

const repository = new CustomerOrdersRepositoryImpl(new CustomerOrdersDataSource());
const fetchOrders = new FetchCustomerOrdersUseCase(repository);
const fetchOrder = new FetchCustomerOrderUseCase(repository);
const cancelOrder = new CancelCustomerOrderUseCase(repository);

export async function fetchCustomerOrders(
  customerId: string,
): Promise<CustomerOrder[]> {
  const orders = await fetchOrders.execute(customerId);
  return orders.map(mapCustomerOrderEntityToPresentation);
}

export async function fetchCustomerOrder(
  customerId: string,
  orderId: string,
): Promise<CustomerOrderDetail | null> {
  const order = await fetchOrder.execute(customerId, orderId);
  return order ? mapCustomerOrderDetailEntityToPresentation(order) : null;
}

export function cancelCustomerOrder(orderId: string): Promise<void> {
  return cancelOrder.execute(orderId);
}
