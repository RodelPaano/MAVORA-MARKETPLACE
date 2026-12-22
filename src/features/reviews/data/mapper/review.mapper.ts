import type {
  PendingReviewItemEntity,
  ProductReviewEntity,
} from "@/features/reviews/domain/entities/review.entity";
import type {
  PendingReviewOrderModel,
  ProductReviewModel,
} from "@/features/reviews/data/models/review.model";

function firstRelation<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export function mapProductReviewModelToEntity(
  model: ProductReviewModel,
): ProductReviewEntity {
  const profile = firstRelation(model.profiles);
  return {
    id: model.id,
    orderId: model.order_id,
    orderItemId: model.order_item_id,
    productId: model.product_id,
    businessId: model.business_id,
    customerId: model.customer_id,
    reviewerName: profile?.full_name?.trim() || "Verified buyer",
    rating: Number(model.rating),
    feedback: model.feedback?.trim() || null,
    createdAt: model.created_at,
  };
}

export function mapPendingReviewOrderModelToEntities(
  model: PendingReviewOrderModel,
  reviewedOrderItemIds: Set<string>,
): PendingReviewItemEntity[] {
  const business = firstRelation(model.businesses);
  return (model.order_items ?? [])
    .filter((item) => !reviewedOrderItemIds.has(item.id))
    .map((item) => ({
      orderId: model.id,
      orderNumber: model.order_number,
      businessId: model.business_id,
      businessName: business?.business_name ?? null,
      orderItemId: item.id,
      productId: item.product_id,
      productName: item.product_name,
      quantity: item.quantity,
    }));
}
