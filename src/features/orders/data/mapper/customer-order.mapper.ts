import type {
  CustomerOrderDetail,
  CustomerOrder as CustomerOrderPresentation,
  CustomerOrderDetailModel,
  CustomerOrderModel,
} from "../models/customer-order.model";
import type {
  CustomerOrderDetailEntity,
  CustomerOrderEntity,
} from "../../domain/entities/customer-order.entity";

export function mapCustomerOrderModelToEntity(
  model: CustomerOrderModel,
): CustomerOrderEntity {
  return {
    id: model.id,
    orderNumber: model.order_number,
    status: model.status,
    paymentStatus: model.payment_status,
    paymentMethod: model.payment_method,
    fulfillmentType: model.fulfillment_type,
    businessId: model.business_id,
    subtotal: model.subtotal,
    deliveryFee: model.delivery_fee,
    total: model.total,
    createdAt: model.created_at,
    pickupTime: model.pickup_time,
    businessName: model.businesses?.business_name ?? null,
    branchName: model.branches?.branch_name ?? null,
    paymentProvider: model.order_payments?.[0]?.payment_provider ?? null,
    items: (model.order_items ?? []).map((item) => ({
      id: item.id,
      productId: item.product_id,
      productName: item.product_name,
      quantity: item.quantity,
      unitPrice: item.unit_price,
      subtotal: item.subtotal,
    })),
  };
}

export function mapCustomerOrderDetailModelToEntity(
  model: CustomerOrderDetailModel,
): CustomerOrderDetailEntity {
  const summary = mapCustomerOrderModelToEntity(model);
  return {
    ...summary,
    deliveryAddress: model.delivery_address,
    payment: model.payment
      ? {
          paymentProvider: model.payment.payment_provider,
          status: model.payment.status,
          receiptUrl: model.payment.receipt_url,
        }
      : null,
    statusHistory: model.statusHistory.map((entry) => ({
      id: entry.id,
      status: entry.status,
      notes: entry.notes,
      createdAt: entry.created_at,
    })),
  };
}

export function mapCustomerOrderEntityToPresentation(
  entity: CustomerOrderEntity,
): CustomerOrderPresentation {
  return {
    id: entity.id,
    order_number: entity.orderNumber,
    status: entity.status,
    payment_status: entity.paymentStatus,
    payment_method: entity.paymentMethod,
    fulfillment_type: entity.fulfillmentType,
    business_id: entity.businessId,
    subtotal: entity.subtotal,
    delivery_fee: entity.deliveryFee,
    total: entity.total,
    created_at: entity.createdAt,
    pickup_time: entity.pickupTime,
    businesses: entity.businessName ? { business_name: entity.businessName } : null,
    branches: entity.branchName ? { branch_name: entity.branchName } : null,
    order_payments: entity.paymentProvider
      ? [{ payment_provider: entity.paymentProvider }]
      : [],
    order_items: entity.items.map((item) => ({
      id: item.id,
      product_id: item.productId,
      product_name: item.productName,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      subtotal: item.subtotal,
    })),
  };
}

export function mapCustomerOrderDetailEntityToPresentation(
  entity: CustomerOrderDetailEntity,
): CustomerOrderDetail {
  return {
    ...mapCustomerOrderEntityToPresentation(entity),
    delivery_address: entity.deliveryAddress,
    payment: entity.payment
      ? {
          payment_provider: entity.payment.paymentProvider,
          status: entity.payment.status,
          receipt_url: entity.payment.receiptUrl,
        }
      : null,
    statusHistory: entity.statusHistory.map((entry) => ({
      id: entry.id,
      status: entry.status,
      notes: entry.notes,
      created_at: entry.createdAt,
    })),
    order_payments: entity.payment
      ? [{ payment_provider: entity.payment.paymentProvider }]
      : [],
  };
}
