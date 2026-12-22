import type {
  SellerOrder,
  SellerOrderSummary,
} from "@/features/seller/data/models/seller-order.model";

/** Seller order and payment review contract. */
export interface ISellerOrderDataSource {
  fetchOrders(businessIds: string[]): Promise<SellerOrderSummary[]>;
  fetchOrder(orderId: string): Promise<SellerOrder | null>;
  getReceiptUrl(storagePath: string): Promise<string>;
  approveOrder(orderId: string): Promise<void>;
  updateOrderStatus(
    orderId: string,
    newStatus: string,
    notes?: string | null,
  ): Promise<void>;
  verifyPayment(paymentId: string, action: "approve" | "reject"): Promise<void>;
}
