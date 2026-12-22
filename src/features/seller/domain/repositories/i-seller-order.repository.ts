import type {
  SellerOrderEntity,
  SellerOrderSummaryEntity,
} from "../entities/seller-order.entity";

export interface ISellerOrderRepository {
  fetchOrdersForProfile(profileId: string): Promise<SellerOrderSummaryEntity[]>;
  fetchOrder(orderId: string): Promise<SellerOrderEntity | null>;
  getReceiptUrl(storagePath: string): Promise<string>;
  approveOrder(orderId: string): Promise<void>;
  updateOrderStatus(
    orderId: string,
    newStatus: string,
    notes?: string | null,
  ): Promise<void>;
  verifyPayment(paymentId: string, action: "approve" | "reject"): Promise<void>;
}
