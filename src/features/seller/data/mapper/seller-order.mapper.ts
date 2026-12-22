import type {
  SellerOrder,
  SellerOrderSummary,
} from "../models/seller-order.model";
import type {
  SellerOrderEntity,
  SellerOrderSummaryEntity,
} from "../../domain/entities/seller-order.entity";

export function mapSellerOrderSummaryModelToEntity(
  model: SellerOrderSummary,
): SellerOrderSummaryEntity {
  return {
    id: model.id,
    orderNumber: model.order_number,
    status: model.status,
    paymentStatus: model.payment_status,
    paymentMethod: model.payment_method,
    fulfillmentType: model.fulfillment_type,
    total: model.total,
    createdAt: model.created_at,
    customerId: model.customer_id,
    customerName: model.profiles?.full_name ?? null,
    customerPhone: model.profiles?.phone_number ?? null,
    businessName: model.businesses?.business_name ?? null,
    branchName: model.branches?.branch_name ?? null,
  };
}

export function mapSellerOrderModelToEntity(model: SellerOrder): SellerOrderEntity {
  return {
    ...mapSellerOrderSummaryModelToEntity(model),
    deliveryAddress: model.delivery_address,
    items: (model.order_items ?? []).map((item) => ({
      id: item.id,
      productName: item.product_name,
      quantity: item.quantity,
      unitPrice: item.unit_price,
      subtotal: item.subtotal,
    })),
    payments: (model.order_payments ?? []).map((payment) => ({
      id: payment.id,
      amount: payment.amount,
      receiptUrl: payment.receipt_url,
      paymentProvider: payment.payment_provider,
      status: payment.status,
    })),
  };
}

export function mapSellerOrderSummaryEntityToModel(
  entity: SellerOrderSummaryEntity,
  ownerId: string | null = null,
): SellerOrderSummary {
  return {
    id: entity.id,
    order_number: entity.orderNumber,
    status: entity.status,
    payment_status: entity.paymentStatus,
    payment_method: entity.paymentMethod,
    fulfillment_type: entity.fulfillmentType,
    total: entity.total,
    created_at: entity.createdAt,
    customer_id: entity.customerId,
    businesses: entity.businessName
      ? { business_name: entity.businessName, owner_id: ownerId ?? "" }
      : null,
    branches: entity.branchName ? { branch_name: entity.branchName } : null,
    profiles: entity.customerName
      ? { full_name: entity.customerName, phone_number: entity.customerPhone }
      : null,
  };
}

export function mapSellerOrderEntityToModel(
  entity: SellerOrderEntity,
  ownerId: string | null = null,
): SellerOrder {
  return {
    ...mapSellerOrderSummaryEntityToModel(entity, ownerId),
    delivery_address: entity.deliveryAddress,
    order_items: entity.items.map((item) => ({
      id: item.id,
      product_name: item.productName,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      subtotal: item.subtotal,
    })),
    order_payments: entity.payments.map((payment) => ({
      id: payment.id,
      amount: payment.amount,
      receipt_url: payment.receiptUrl,
      payment_provider: payment.paymentProvider,
      status: payment.status,
    })),
  };
}
