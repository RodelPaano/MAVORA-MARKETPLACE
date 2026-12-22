import type {
  RenewalContext,
  RenewalPlan,
  SellerRenewalContextModel,
  SellerRenewalPlanModel,
} from "../models/seller-renewal.model";
import type {
  SellerSubscriptionOverview,
  SellerSubscriptionOverviewModel,
} from "../models/seller-subscription.model";
import type {
  RenewalContextEntity,
  RenewalPlanEntity,
  SellerSubscriptionEntity,
} from "../../domain/entities/seller-subscription.entity";

export function mapSubscriptionOverviewModelToEntity(
  model: SellerSubscriptionOverviewModel,
): SellerSubscriptionEntity {
  return { ...model, features: [...model.features] };
}

export function mapSubscriptionOverviewEntityToModel(
  entity: SellerSubscriptionEntity,
): SellerSubscriptionOverview {
  return { ...entity, features: [...entity.features] };
}

export function mapRenewalPlanModelToEntity(
  model: SellerRenewalPlanModel,
): RenewalPlanEntity {
  return { ...model, features: [...model.features] };
}

export function mapRenewalPlanEntityToModel(
  entity: RenewalPlanEntity,
): RenewalPlan {
  return { ...entity, features: [...entity.features] };
}

export function mapRenewalContextModelToEntity(
  model: SellerRenewalContextModel,
): RenewalContextEntity {
  return {
    ...model,
    pendingPayment: model.pendingPayment ? { ...model.pendingPayment } : null,
  };
}

export function mapRenewalContextEntityToModel(
  entity: RenewalContextEntity,
): RenewalContext {
  return {
    ...entity,
    pendingPayment: entity.pendingPayment ? { ...entity.pendingPayment } : null,
  };
}
