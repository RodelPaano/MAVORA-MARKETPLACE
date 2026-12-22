import type { SellerReviewModel } from "../models/seller-review.model";
import type { SellerReviewEntity } from "../../domain/entities/seller-review.entity";

export function mapSellerReviewModelToEntity(
  model: SellerReviewModel,
): SellerReviewEntity {
  return {
    id: model.id,
    productId: model.product_id,
    productName: model.product_name,
    businessId: model.business_id,
    customerId: model.customer_id,
    reviewerName: model.reviewer_name,
    rating: Number(model.rating),
    feedback: model.feedback,
    createdAt: model.created_at,
  };
}
