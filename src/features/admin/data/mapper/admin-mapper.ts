import type {
  AdminApplication,
  AdminBusiness,
  AdminCategory,
  AdminOrder,
  AdminSubscriptionPayment,
  AdminUser,
  PlatformSummary,
} from "../models/admin.model";
import type {
  AdminApplicationEntity,
  AdminBusinessEntity,
  AdminCategoryEntity,
  AdminOrderEntity,
  AdminSubscriptionPaymentEntity,
  AdminUserEntity,
  PlatformSummaryEntity,
} from "../../domain/entities/admin.entity";

export function mapPlatformSummaryModelToEntity(
  model: PlatformSummary,
): PlatformSummaryEntity {
  return { ...model };
}

export function mapPlatformSummaryEntityToModel(
  entity: PlatformSummaryEntity,
): PlatformSummary {
  return { ...entity };
}

export function mapAdminBusinessModelToEntity(
  model: AdminBusiness,
): AdminBusinessEntity {
  return { ...model };
}

export function mapAdminBusinessEntityToModel(
  entity: AdminBusinessEntity,
): AdminBusiness {
  return { ...entity };
}

export function mapAdminOrderModelToEntity(model: AdminOrder): AdminOrderEntity {
  return { ...model };
}

export function mapAdminOrderEntityToModel(entity: AdminOrderEntity): AdminOrder {
  return { ...entity };
}

export function mapAdminApplicationModelToEntity(
  model: AdminApplication,
): AdminApplicationEntity {
  return { ...model };
}

export function mapAdminApplicationEntityToModel(
  entity: AdminApplicationEntity,
): AdminApplication {
  return { ...entity };
}

export function mapAdminUserModelToEntity(model: AdminUser): AdminUserEntity {
  return { ...model };
}

export function mapAdminUserEntityToModel(entity: AdminUserEntity): AdminUser {
  return { ...entity };
}

export function mapAdminCategoryModelToEntity(
  model: AdminCategory,
): AdminCategoryEntity {
  return { ...model };
}

export function mapAdminCategoryEntityToModel(
  entity: AdminCategoryEntity,
): AdminCategory {
  return { ...entity };
}

export function mapAdminPaymentModelToEntity(
  model: AdminSubscriptionPayment,
): AdminSubscriptionPaymentEntity {
  return { ...model };
}

export function mapAdminPaymentEntityToModel(
  entity: AdminSubscriptionPaymentEntity,
): AdminSubscriptionPayment {
  return { ...entity };
}
