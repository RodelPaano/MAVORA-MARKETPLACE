import { AdminDataSource } from "@/features/admin/data/datasources/admin-data-source";
import { AdminRepositoryImpl } from "@/features/admin/data/repositories/admin.repository.impl";
import {
  mapAdminApplicationEntityToModel,
  mapAdminBusinessEntityToModel,
  mapAdminCategoryEntityToModel,
  mapAdminOrderDetailsEntityToModel,
  mapAdminOrderEntityToModel,
  mapAdminPaymentEntityToModel,
  mapAdminStaffEntityToModel,
  mapAdminReviewEntityToModel,
  mapAdminUserEntityToModel,
  mapPlatformSummaryEntityToModel,
} from "@/features/admin/data/mapper/admin-mapper";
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
import {
  CreateAdminCategoryUseCase,
  DeleteAdminUserUseCase,
  DeleteStaffUseCase,
  FetchAdminApplicationsUseCase,
  FetchAdminBusinessesUseCase,
  FetchAdminCategoriesUseCase,
  FetchAdminOrderDetailsUseCase,
  FetchAdminOrdersUseCase,
  FetchAdminStaffUseCase,
  FetchAdminReceiptUrlUseCase,
  FetchAdminReviewsUseCase,
  FetchAdminSubscriptionPaymentsUseCase,
  FetchAdminUsersUseCase,
  FetchPlatformSummaryUseCase,
  ReviewApplicationUseCase,
  ReviewBusinessUseCase,
  ReviewSubscriptionPaymentUseCase,
  SetAdminCategoryActiveUseCase,
  SetStaffBlockedUseCase,
  SetStaffSuspendedUseCase,
  SetUserSuspendedUseCase,
  UpdateAdminReviewUseCase,
} from "@/features/admin/domain/usecases/admin-usecases";

export type {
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

export {
  ADMIN_PERIOD_OPTIONS,
  adminPeriodCaption,
  adminPeriodStart,
  matchesAdminPeriod,
  summarizeAdminOrderStores,
  groupAdminStoreOrdersByPeriod,
} from "@/features/admin/domain/usecases/admin-period";
export type {
  AdminPeriod,
  AdminPeriodOption,
  AdminOrderStoreSummary,
  AdminOrderBucketGroup,
} from "@/features/admin/domain/usecases/admin-period";

const repository = new AdminRepositoryImpl(new AdminDataSource());
const fetchSummary = new FetchPlatformSummaryUseCase(repository);
const fetchBusinesses = new FetchAdminBusinessesUseCase(repository);
const reviewBusinessUC = new ReviewBusinessUseCase(repository);
const fetchOrders = new FetchAdminOrdersUseCase(repository);
const fetchOrderDetailsUC = new FetchAdminOrderDetailsUseCase(repository);
const fetchStaffUC = new FetchAdminStaffUseCase(repository);
const setStaffSuspendedUC = new SetStaffSuspendedUseCase(repository);
const setStaffBlockedUC = new SetStaffBlockedUseCase(repository);
const deleteStaffUC = new DeleteStaffUseCase(repository);
const fetchApplications = new FetchAdminApplicationsUseCase(repository);
const reviewApplicationUC = new ReviewApplicationUseCase(repository);
const fetchUsers = new FetchAdminUsersUseCase(repository);
const setSuspended = new SetUserSuspendedUseCase(repository);
const deleteUserUC = new DeleteAdminUserUseCase(repository);
const fetchCategories = new FetchAdminCategoriesUseCase(repository);
const createCategoryUC = new CreateAdminCategoryUseCase(repository);
const setCategoryActiveUC = new SetAdminCategoryActiveUseCase(repository);
const fetchPayments = new FetchAdminSubscriptionPaymentsUseCase(repository);
const fetchReceiptUrl = new FetchAdminReceiptUrlUseCase(repository);
const reviewPaymentUC = new ReviewSubscriptionPaymentUseCase(repository);
const fetchReviewsUC = new FetchAdminReviewsUseCase(repository);
const updateReviewUC = new UpdateAdminReviewUseCase(repository);

export async function fetchPlatformSummary(
  fromDate: string,
  toDate: string,
): Promise<PlatformSummary | null> {
  const summary = await fetchSummary.execute({ fromDate, toDate });
  return summary ? mapPlatformSummaryEntityToModel(summary) : null;
}

export async function fetchAdminBusinesses(): Promise<AdminBusiness[]> {
  const businesses = await fetchBusinesses.execute();
  return businesses.map(mapAdminBusinessEntityToModel);
}

export function reviewBusiness(
  businessId: string,
  action: "approve" | "reject",
  notes: string | null,
): Promise<void> {
  return reviewBusinessUC.execute({ businessId, action, notes });
}

export async function fetchAdminOrders(): Promise<AdminOrder[]> {
  const orders = await fetchOrders.execute();
  return orders.map(mapAdminOrderEntityToModel);
}

export async function fetchAdminOrderDetails(
  orderId: string,
): Promise<AdminOrderDetails | null> {
  const details = await fetchOrderDetailsUC.execute(orderId);
  return details ? mapAdminOrderDetailsEntityToModel(details) : null;
}

export async function fetchAdminStaff(): Promise<AdminStaff[]> {
  const staff = await fetchStaffUC.execute();
  return staff.map(mapAdminStaffEntityToModel);
}

export function setStaffSuspended(
  memberId: string,
  suspended: boolean,
): Promise<void> {
  return setStaffSuspendedUC.execute(memberId, suspended);
}

export function setStaffBlocked(memberId: string, blocked: boolean): Promise<void> {
  return setStaffBlockedUC.execute(memberId, blocked);
}

export function deleteStaff(memberId: string): Promise<void> {
  return deleteStaffUC.execute(memberId);
}

export async function fetchAdminApplications(): Promise<AdminApplication[]> {
  const applications = await fetchApplications.execute();
  return applications.map(mapAdminApplicationEntityToModel);
}

export function reviewApplication(
  applicationId: string,
  status: "approved" | "rejected",
  notes: string | null,
): Promise<void> {
  return reviewApplicationUC.execute({ applicationId, status, notes });
}

export async function fetchAdminUsers(): Promise<AdminUser[]> {
  const users = await fetchUsers.execute();
  return users.map(mapAdminUserEntityToModel);
}

export function setAdminUserSuspended(
  userId: string,
  suspended: boolean,
): Promise<void> {
  return setSuspended.execute(userId, suspended);
}

export function deleteAdminUser(userId: string): Promise<void> {
  return deleteUserUC.execute(userId);
}

export async function fetchAdminCategories(): Promise<AdminCategory[]> {
  const categories = await fetchCategories.execute();
  return categories.map(mapAdminCategoryEntityToModel);
}

export function createAdminCategory(name: string): Promise<void> {
  return createCategoryUC.execute(name);
}

export function setAdminCategoryActive(
  categoryId: string,
  isActive: boolean,
): Promise<void> {
  return setCategoryActiveUC.execute(categoryId, isActive);
}

export async function fetchAdminSubscriptionPayments(): Promise<
  AdminSubscriptionPayment[]
> {
  const payments = await fetchPayments.execute();
  return payments.map(mapAdminPaymentEntityToModel);
}

export function fetchAdminSubscriptionReceiptUrl(
  storagePath: string,
): Promise<string> {
  return fetchReceiptUrl.execute(storagePath);
}

export function reviewSubscriptionPayment(
  paymentId: string,
  action: "approve" | "reject",
  notes: string | null,
): Promise<void> {
  return reviewPaymentUC.execute({ paymentId, action, notes });
}

export async function fetchAdminReviews(): Promise<AdminReview[]> {
  const reviews = await fetchReviewsUC.execute();
  return reviews.map(mapAdminReviewEntityToModel);
}

export function updateAdminReview(
  reviewId: string,
  rating: number,
  feedback: string | null,
): Promise<void> {
  return updateReviewUC.execute({ reviewId, rating, feedback });
}
