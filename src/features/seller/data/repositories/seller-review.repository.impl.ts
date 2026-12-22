import type { ISellerReviewDataSource } from "@/features/seller/data/datasources/i-seller-review-data-source";
import type { ISellerManagementDataSource } from "@/features/seller/data/datasources/i-seller-management-data-source";
import { mapSellerReviewModelToEntity } from "@/features/seller/data/mapper/seller-review.mapper";
import type { SellerReviewEntity } from "@/features/seller/domain/entities/seller-review.entity";
import type { ISellerReviewRepository } from "@/features/seller/domain/repositories/i-seller-review.repository";

export class SellerReviewRepositoryImpl implements ISellerReviewRepository {
  constructor(
    private readonly dataSource: ISellerReviewDataSource,
    private readonly managementDataSource: ISellerManagementDataSource,
  ) {}

  async fetchReviewsForProfile(profileId: string): Promise<SellerReviewEntity[]> {
    const businesses = await this.managementDataSource.fetchBusinesses(profileId);
    const businessIds = businesses.map((business) => business.id);
    if (!businessIds.length) return [];
    return (await this.dataSource.fetchReviews(businessIds)).map(
      mapSellerReviewModelToEntity,
    );
  }
}
