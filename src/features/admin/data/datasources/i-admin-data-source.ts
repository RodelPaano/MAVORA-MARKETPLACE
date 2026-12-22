import type {
  AdminApplication,
  AdminBusiness,
  AdminCategory,
  AdminOrder,
  AdminOrderDetails,
  AdminReview,
  AdminStaff,
  AdminSubscriptionPayment,
  AdminUser,
  PlatformSummary,
} from "@/features/admin/data/models/admin.model";

/** Admin console storage contract. */
export interface IAdminDataSource {
  fetchPlatformSummary(
    fromDate: string,
    toDate: string,
  ): Promise<PlatformSummary | null>;
  fetchBusinesses(): Promise<AdminBusiness[]>;
  reviewBusiness(
    businessId: string,
    action: "approve" | "reject",
    notes: string | null,
  ): Promise<void>;
  fetchOrders(): Promise<AdminOrder[]>;
  fetchOrderDetails(orderId: string): Promise<AdminOrderDetails | null>;
  fetchStaff(): Promise<AdminStaff[]>;
  setStaffSuspended(memberId: string, suspended: boolean): Promise<void>;
  setStaffBlocked(memberId: string, blocked: boolean): Promise<void>;
  deleteStaff(memberId: string): Promise<void>;
  fetchApplications(): Promise<AdminApplication[]>;
  reviewApplication(
    applicationId: string,
    status: "approved" | "rejected",
    notes: string | null,
  ): Promise<void>;
  fetchUsers(): Promise<AdminUser[]>;
  setUserSuspended(userId: string, suspended: boolean): Promise<void>;
  deleteUser(userId: string): Promise<void>;
  fetchCategories(): Promise<AdminCategory[]>;
  createCategory(name: string): Promise<void>;
  setCategoryActive(categoryId: string, isActive: boolean): Promise<void>;
  fetchSubscriptionPayments(): Promise<AdminSubscriptionPayment[]>;
  getSubscriptionReceiptUrl(storagePath: string): Promise<string>;
  reviewSubscriptionPayment(
    paymentId: string,
    action: "approve" | "reject",
    notes: string | null,
  ): Promise<void>;
  fetchReviews(): Promise<AdminReview[]>;
  updateReview(
    reviewId: string,
    rating: number,
    feedback: string | null,
  ): Promise<void>;
}
