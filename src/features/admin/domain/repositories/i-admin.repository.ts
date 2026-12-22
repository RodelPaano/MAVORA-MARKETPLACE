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
} from "../entities/admin.entity";
import type {
  PlatformSummaryRangeInput,
  ReviewBusinessInput,
  ReviewSellerApplicationInput,
  ReviewSubscriptionPaymentInput,
  UpdateAdminReviewInput,
} from "../inputs/admin.inputs";

export interface IAdminRepository {
  fetchPlatformSummary(
    range: PlatformSummaryRangeInput,
  ): Promise<PlatformSummaryEntity | null>;
  fetchBusinesses(): Promise<AdminBusinessEntity[]>;
  reviewBusiness(input: ReviewBusinessInput): Promise<void>;
  fetchOrders(): Promise<AdminOrderEntity[]>;
  fetchOrderDetails(orderId: string): Promise<AdminOrderDetailsEntity | null>;
  fetchStaff(): Promise<AdminStaffEntity[]>;
  setStaffSuspended(memberId: string, suspended: boolean): Promise<void>;
  setStaffBlocked(memberId: string, blocked: boolean): Promise<void>;
  deleteStaff(memberId: string): Promise<void>;
  fetchApplications(): Promise<AdminApplicationEntity[]>;
  reviewApplication(input: ReviewSellerApplicationInput): Promise<void>;
  fetchUsers(): Promise<AdminUserEntity[]>;
  setUserSuspended(userId: string, suspended: boolean): Promise<void>;
  deleteUser(userId: string): Promise<void>;
  fetchCategories(): Promise<AdminCategoryEntity[]>;
  createCategory(name: string): Promise<void>;
  setCategoryActive(categoryId: string, isActive: boolean): Promise<void>;
  fetchSubscriptionPayments(): Promise<AdminSubscriptionPaymentEntity[]>;
  getSubscriptionReceiptUrl(storagePath: string): Promise<string>;
  reviewSubscriptionPayment(input: ReviewSubscriptionPaymentInput): Promise<void>;
  fetchReviews(): Promise<AdminReviewEntity[]>;
  updateReview(input: UpdateAdminReviewInput): Promise<void>;
}
