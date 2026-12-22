import type { ICustomerOrdersDataSource } from "@/features/orders/data/datasources/i-customer-orders-data-source";
import {
  mapCustomerOrderDetailModelToEntity,
  mapCustomerOrderModelToEntity,
} from "@/features/orders/data/mapper/customer-order.mapper";
import type {
  CustomerOrderDetailEntity,
  CustomerOrderEntity,
} from "@/features/orders/domain/entities/customer-order.entity";
import type { ICustomerOrdersRepository } from "@/features/orders/domain/repositories/i-customer-orders.repository";

export class CustomerOrdersRepositoryImpl implements ICustomerOrdersRepository {
  constructor(private readonly dataSource: ICustomerOrdersDataSource) {}

  async fetchOrders(customerId: string): Promise<CustomerOrderEntity[]> {
    const models = await this.dataSource.fetchOrders(customerId);
    return models.map(mapCustomerOrderModelToEntity);
  }

  async fetchOrder(
    customerId: string,
    orderId: string,
  ): Promise<CustomerOrderDetailEntity | null> {
    const model = await this.dataSource.fetchOrder(customerId, orderId);
    return model ? mapCustomerOrderDetailModelToEntity(model) : null;
  }

  cancelOrder(orderId: string): Promise<void> {
    return this.dataSource.cancelOrder(orderId);
  }
}
