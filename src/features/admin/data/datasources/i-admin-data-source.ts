import type {
  AdminApplication,
  AdminBusiness,
  AdminCategory,
  AdminOrder,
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
  fetchApplications(): Promise<AdminApplication[]>;
  reviewApplication(
    applicationId: string,
    status: "approved" | "rejected",
    notes: string | null,
  ): Promise<void>;
  fetchUsers(): Promise<AdminUser[]>;
  fetchCategories(): Promise<AdminCategory[]>;
  createCategory(name: string): Promise<void>;
  setCategoryActive(categoryId: string, isActive: boolean): Promise<void>;
  fetchSubscriptionPayments(): Promise<AdminSubscriptionPayment[]>;
  reviewSubscriptionPayment(
    paymentId: string,
    action: "approve" | "reject",
    notes: string | null,
  ): Promise<void>;
}
