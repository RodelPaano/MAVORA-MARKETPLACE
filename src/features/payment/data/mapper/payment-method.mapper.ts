import type {
  BusinessPaymentMethod,
  SellerBranchFulfillment,
  SellerPaymentBusiness,
} from "../models/payment-method.model";
import type {
  BusinessPaymentMethodEntity,
  SellerBranchFulfillmentEntity,
  SellerPaymentBusinessEntity,
} from "../../domain/entities/payment-method.entity";

export function mapSellerPaymentBusinessModelToEntity(
  model: SellerPaymentBusiness,
): SellerPaymentBusinessEntity {
  return {
    id: model.id,
    ownerId: model.owner_id,
    businessName: model.business_name,
    codEnabled: model.cod_enabled,
    deliveryEnabled: model.delivery_enabled,
    status: model.status,
  };
}

export function mapBranchFulfillmentModelToEntity(
  model: SellerBranchFulfillment,
): SellerBranchFulfillmentEntity {
  return {
    id: model.id,
    branchName: model.branch_name,
    deliveryEnabled: model.delivery_enabled,
    deliveryFee: model.delivery_fee,
    pickupEnabled: model.pickup_enabled,
  };
}

export function mapPaymentMethodModelToEntity(
  model: BusinessPaymentMethod,
): BusinessPaymentMethodEntity {
  return {
    id: model.id,
    businessId: model.business_id,
    provider: model.provider,
    accountName: model.account_name,
    accountNumber: model.account_number,
    qrStoragePath: model.qr_storage_path,
    isEnabled: model.is_enabled,
  };
}

export function mapSellerPaymentBusinessEntityToModel(
  entity: SellerPaymentBusinessEntity,
): SellerPaymentBusiness {
  return {
    id: entity.id,
    owner_id: entity.ownerId,
    business_name: entity.businessName,
    cod_enabled: entity.codEnabled,
    delivery_enabled: entity.deliveryEnabled,
    status: entity.status,
  };
}

export function mapBranchFulfillmentEntityToModel(
  entity: SellerBranchFulfillmentEntity,
): SellerBranchFulfillment {
  return {
    id: entity.id,
    branch_name: entity.branchName,
    delivery_enabled: entity.deliveryEnabled,
    delivery_fee: entity.deliveryFee,
    pickup_enabled: entity.pickupEnabled,
  };
}

export function mapPaymentMethodEntityToModel(
  entity: BusinessPaymentMethodEntity,
): BusinessPaymentMethod {
  return {
    id: entity.id,
    business_id: entity.businessId,
    provider: entity.provider,
    account_name: entity.accountName,
    account_number: entity.accountNumber,
    qr_storage_path: entity.qrStoragePath,
    is_enabled: entity.isEnabled,
  };
}
