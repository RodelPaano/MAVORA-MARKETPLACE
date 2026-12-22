import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type {
  SellerOrderEntity,
  SellerOrderSummaryEntity,
} from "../entities/seller-order.entity";
import type { ISellerOrderRepository } from "../repositories/i-seller-order.repository";

function assertId(value: string, label: string): void {
  if (!isUuid(value)) throw ValidationError(`Invalid ${label}.`);
}

export class FetchSellerOrdersUseCase {
  constructor(private readonly repository: ISellerOrderRepository) {}
  execute(profileId: string): Promise<SellerOrderSummaryEntity[]> {
    assertId(profileId, "account");
    return this.repository.fetchOrdersForProfile(profileId);
  }
}

export class FetchSellerOrderUseCase {
  constructor(private readonly repository: ISellerOrderRepository) {}
  execute(orderId: string): Promise<SellerOrderEntity | null> {
    assertId(orderId, "order");
    return this.repository.fetchOrder(orderId);
  }
}

export class GetSellerReceiptUrlUseCase {
  constructor(private readonly repository: ISellerOrderRepository) {}
  execute(storagePath: string): Promise<string> {
    if (!storagePath.trim()) throw ValidationError("Receipt path is missing.");
    return this.repository.getReceiptUrl(storagePath);
  }
}

export class ApproveSellerOrderUseCase {
  constructor(private readonly repository: ISellerOrderRepository) {}
  async execute(orderId: string): Promise<void> {
    assertId(orderId, "order");
    await this.repository.approveOrder(orderId);
  }
}

export class UpdateSellerOrderStatusUseCase {
  constructor(private readonly repository: ISellerOrderRepository) {}
  async execute(
    orderId: string,
    newStatus: string,
    notes?: string | null,
  ): Promise<void> {
    assertId(orderId, "order");
    if (!newStatus.trim()) throw ValidationError("Choose an order status.");
    await this.repository.updateOrderStatus(orderId, newStatus.trim(), notes);
  }
}

export class VerifySellerPaymentUseCase {
  constructor(private readonly repository: ISellerOrderRepository) {}
  async execute(paymentId: string, action: "approve" | "reject"): Promise<void> {
    assertId(paymentId, "payment");
    await this.repository.verifyPayment(paymentId, action);
  }
}
