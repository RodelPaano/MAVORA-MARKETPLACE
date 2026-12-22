import type { SellerReviewModel } from "@/features/seller/data/models/seller-review.model";

export interface ISellerReviewDataSource {
  fetchReviews(businessIds: string[]): Promise<SellerReviewModel[]>;
}
