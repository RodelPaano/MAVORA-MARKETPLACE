import type { IAdminDataSource } from "@/features/admin/data/datasources/i-admin-data-source";
import {
  mapAdminApplicationModelToEntity,
  mapAdminBusinessModelToEntity,
  mapAdminCategoryModelToEntity,
  mapAdminOrderDetailsModelToEntity,
  mapAdminOrderModelToEntity,
  mapAdminPaymentModelToEntity,
  mapAdminStaffModelToEntity,
  mapAdminReviewModelToEntity,
  mapAdminUserModelToEntity,
  mapPlatformSummaryModelToEntity,
} from "@/features/admin/data/mapper/admin-mapper";
import type {
  AdminApplicationEntity,
  AdminBusinessEntity,
  AdminCategoryEntity,
  AdminOrderDetailsEntity,
  AdminOrderEntity,
  AdminReviewEntity,
  AdminStaffEntity,
  AdminSubscriptionPaymentEntity,
  AdminUserEntity,
  PlatformSummaryEntity,
} from "@/features/admin/domain/entities/admin.entity";
import type {
  PlatformSummaryRangeInput,
  ReviewBusinessInput,
  ReviewSellerApplicationInput,
  ReviewSubscriptionPaymentInput,
  UpdateAdminReviewInput,
} from "@/features/admin/domain/inputs/admin.inputs";
import type { IAdminRepository } from "@/features/admin/domain/repositories/i-admin.repository";

export class AdminRepositoryImpl implements IAdminRepository {
  constructor(private readonly dataSource: IAdminDataSource) {}

  async fetchPlatformSummary(
    range: PlatformSummaryRangeInput,
  ): Promise<PlatformSummaryEntity | null> {
    const model = await this.dataSource.fetchPlatformSummary(
      range.fromDate,
      range.toDate,
    );
    return model ? mapPlatformSummaryModelToEntity(model) : null;
  }

  async fetchBusinesses(): Promise<AdminBusinessEntity[]> {
    const models = await this.dataSource.fetchBusinesses();
    return models.map(mapAdminBusinessModelToEntity);
  }

  reviewBusiness(input: ReviewBusinessInput): Promise<void> {
    return this.dataSource.reviewBusiness(input.businessId, input.action, input.notes);
  }

  async fetchOrders(): Promise<AdminOrderEntity[]> {
    const models = await this.dataSource.fetchOrders();
    return models.map(mapAdminOrderModelToEntity);
  }

  async fetchOrderDetails(orderId: string): Promise<AdminOrderDetailsEntity | null> {
    const model = await this.dataSource.fetchOrderDetails(orderId);
    return model ? mapAdminOrderDetailsModelToEntity(model) : null;
  }

  async fetchStaff(): Promise<AdminStaffEntity[]> {
    const models = await this.dataSource.fetchStaff();
    return models.map(mapAdminStaffModelToEntity);
  }

  setStaffSuspended(memberId: string, suspended: boolean): Promise<void> {
    return this.dataSource.setStaffSuspended(memberId, suspended);
  }

  setStaffBlocked(memberId: string, blocked: boolean): Promise<void> {
    return this.dataSource.setStaffBlocked(memberId, blocked);
  }

  deleteStaff(memberId: string): Promise<void> {
    return this.dataSource.deleteStaff(memberId);
  }

  async fetchApplications(): Promise<AdminApplicationEntity[]> {
    const models = await this.dataSource.fetchApplications();
    return models.map(mapAdminApplicationModelToEntity);
  }

  reviewApplication(input: ReviewSellerApplicationInput): Promise<void> {
    return this.dataSource.reviewApplication(
      input.applicationId,
      input.status,
      input.notes,
    );
  }

  async fetchUsers(): Promise<AdminUserEntity[]> {
    const models = await this.dataSource.fetchUsers();
    return models.map(mapAdminUserModelToEntity);
  }

  setUserSuspended(userId: string, suspended: boolean): Promise<void> {
    return this.dataSource.setUserSuspended(userId, suspended);
  }

  deleteUser(userId: string): Promise<void> {
    return this.dataSource.deleteUser(userId);
  }

  async fetchCategories(): Promise<AdminCategoryEntity[]> {
    const models = await this.dataSource.fetchCategories();
    return models.map(mapAdminCategoryModelToEntity);
  }

  createCategory(name: string): Promise<void> {
    return this.dataSource.createCategory(name);
  }

  setCategoryActive(categoryId: string, isActive: boolean): Promise<void> {
    return this.dataSource.setCategoryActive(categoryId, isActive);
  }

  async fetchSubscriptionPayments(): Promise<AdminSubscriptionPaymentEntity[]> {
    const models = await this.dataSource.fetchSubscriptionPayments();
    return models.map(mapAdminPaymentModelToEntity);
  }

  getSubscriptionReceiptUrl(storagePath: string): Promise<string> {
    return this.dataSource.getSubscriptionReceiptUrl(storagePath);
  }

  reviewSubscriptionPayment(input: ReviewSubscriptionPaymentInput): Promise<void> {
    return this.dataSource.reviewSubscriptionPayment(
      input.paymentId,
      input.action,
      input.notes,
    );
  }

  async fetchReviews(): Promise<AdminReviewEntity[]> {
    const models = await this.dataSource.fetchReviews();
    return models.map(mapAdminReviewModelToEntity);
  }

  updateReview(input: UpdateAdminReviewInput): Promise<void> {
    return this.dataSource.updateReview(
      input.reviewId,
      input.rating,
      input.feedback,
    );
  }
}
