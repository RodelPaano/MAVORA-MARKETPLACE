import type { ISellerOrderDataSource } from "@/features/seller/data/datasources/i-seller-order-data-source";
import type { ISellerManagementDataSource } from "@/features/seller/data/datasources/i-seller-management-data-source";
import {
  mapSellerOrderModelToEntity,
  mapSellerOrderSummaryModelToEntity,
} from "@/features/seller/data/mapper/seller-order.mapper";
import type {
  SellerOrderEntity,
  SellerOrderSummaryEntity,
} from "@/features/seller/domain/entities/seller-order.entity";
import type { ISellerOrderRepository } from "@/features/seller/domain/repositories/i-seller-order.repository";

export class SellerOrderRepositoryImpl implements ISellerOrderRepository {
  constructor(
    private readonly dataSource: ISellerOrderDataSource,
    private readonly managementDataSource: ISellerManagementDataSource,
  ) {}

  async fetchOrdersForProfile(profileId: string): Promise<SellerOrderSummaryEntity[]> {
    const businesses = await this.managementDataSource.fetchBusinesses(profileId);
    const ids = businesses.map((business) => business.id);
    if (!ids.length) return [];
    return (await this.dataSource.fetchOrders(ids)).map(
      mapSellerOrderSummaryModelToEntity,
    );
  }

  async fetchOrder(orderId: string): Promise<SellerOrderEntity | null> {
    const model = await this.dataSource.fetchOrder(orderId);
    return model ? mapSellerOrderModelToEntity(model) : null;
  }

  getReceiptUrl(storagePath: string): Promise<string> {
    return this.dataSource.getReceiptUrl(storagePath);
  }

  approveOrder(orderId: string): Promise<void> {
    return this.dataSource.approveOrder(orderId);
  }

  updateOrderStatus(
    orderId: string,
    newStatus: string,
    notes?: string | null,
  ): Promise<void> {
    return this.dataSource.updateOrderStatus(orderId, newStatus, notes);
  }

  verifyPayment(paymentId: string, action: "approve" | "reject"): Promise<void> {
    return this.dataSource.verifyPayment(paymentId, action);
  }
}
