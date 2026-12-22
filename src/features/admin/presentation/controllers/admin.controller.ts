import { AdminDataSource } from "@/features/admin/data/datasources/admin-data-source";
import { AdminRepositoryImpl } from "@/features/admin/data/repositories/admin.repository.impl";
import {
  mapAdminApplicationEntityToModel,
  mapAdminBusinessEntityToModel,
  mapAdminCategoryEntityToModel,
  mapAdminOrderEntityToModel,
  mapAdminPaymentEntityToModel,
  mapAdminUserEntityToModel,
  mapPlatformSummaryEntityToModel,
} from "@/features/admin/data/mapper/admin-mapper";
import type {
  AdminApplication,
  AdminBusiness,
  AdminCategory,
  AdminOrder,
  AdminSubscriptionPayment,
  AdminUser,
  PlatformSummary,
} from "@/features/admin/data/models/admin.model";
import {
  CreateAdminCategoryUseCase,
  DeleteAdminUserUseCase,
  FetchAdminApplicationsUseCase,
  FetchAdminBusinessesUseCase,
  FetchAdminCategoriesUseCase,
  FetchAdminOrdersUseCase,
  FetchAdminReceiptUrlUseCase,
  FetchAdminSubscriptionPaymentsUseCase,
  FetchAdminUsersUseCase,
  FetchPlatformSummaryUseCase,
  ReviewApplicationUseCase,
  ReviewBusinessUseCase,
  ReviewSubscriptionPaymentUseCase,
  SetAdminCategoryActiveUseCase,
  SetUserSuspendedUseCase,
} from "@/features/admin/domain/usecases/admin-usecases";

export type {
  AdminApplication,
  AdminBusiness,
  AdminCategory,
  AdminOrder,
  AdminSubscriptionPayment,
  AdminUser,
  PlatformSummary,
} from "@/features/admin/data/models/admin.model";

const repository = new AdminRepositoryImpl(new AdminDataSource());
const fetchSummary = new FetchPlatformSummaryUseCase(repository);
const fetchBusinesses = new FetchAdminBusinessesUseCase(repository);
const reviewBusinessUC = new ReviewBusinessUseCase(repository);
const fetchOrders = new FetchAdminOrdersUseCase(repository);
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
