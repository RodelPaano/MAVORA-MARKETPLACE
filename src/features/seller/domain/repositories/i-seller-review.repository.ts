import type { SellerReviewEntity } from "../entities/seller-review.entity";

export interface ISellerReviewRepository {
  fetchReviewsForProfile(profileId: string): Promise<SellerReviewEntity[]>;
}
