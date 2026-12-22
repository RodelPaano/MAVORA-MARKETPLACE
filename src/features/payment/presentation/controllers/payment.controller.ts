import { PaymentMethodDataSource } from "@/features/payment/data/datasources/payment-method-data-source";
import { PaymentMethodRepositoryImpl } from "@/features/payment/data/repositories/payment-method.repository.impl";
import {
  mapBranchFulfillmentEntityToModel,
  mapPaymentMethodEntityToModel,
  mapSellerPaymentBusinessEntityToModel,
} from "@/features/payment/data/mapper/payment-method.mapper";
import type {
  BusinessPaymentMethod,
  SellerBranchFulfillment,
  SellerPaymentBusiness,
} from "@/features/payment/data/models/payment-method.model";
import type { PaymentMethodInput } from "@/features/payment/domain/inputs/payment-method.inputs";
import {
  CreateBusinessPaymentMethodUseCase,
  DeleteBusinessPaymentMethodUseCase,
  FetchBusinessBranchesUseCase,
  FetchBusinessPaymentMethodsUseCase,
  FetchSellerPaymentBusinessesUseCase,
  SetBusinessCashOnDeliveryUseCase,
  SetBusinessDeliveryEnabledUseCase,
  UpdateBranchFulfillmentUseCase,
  UpdateBusinessPaymentMethodUseCase,
} from "@/features/payment/domain/usecases/payment-method-usecases";

export type {
  BusinessPaymentMethod,
  SellerBranchFulfillment,
  SellerPaymentBusiness,
} from "@/features/payment/data/models/payment-method.model";
export type { PaymentMethodInput } from "@/features/payment/domain/inputs/payment-method.inputs";

const repository = new PaymentMethodRepositoryImpl(new PaymentMethodDataSource());
const fetchBusinesses = new FetchSellerPaymentBusinessesUseCase(repository);
const fetchBranches = new FetchBusinessBranchesUseCase(repository);
const fetchMethods = new FetchBusinessPaymentMethodsUseCase(repository);
const setDelivery = new SetBusinessDeliveryEnabledUseCase(repository);
const updateBranch = new UpdateBranchFulfillmentUseCase(repository);
const setCash = new SetBusinessCashOnDeliveryUseCase(repository);
const createMethod = new CreateBusinessPaymentMethodUseCase(repository);
const updateMethod = new UpdateBusinessPaymentMethodUseCase(repository);
const deleteMethod = new DeleteBusinessPaymentMethodUseCase(repository);

export async function fetchSellerPaymentBusinesses(
  ownerId: string,
): Promise<SellerPaymentBusiness[]> {
  const businesses = await fetchBusinesses.execute(ownerId);
  return businesses.map(mapSellerPaymentBusinessEntityToModel);
}

export async function fetchBusinessBranches(
  businessId: string,
): Promise<SellerBranchFulfillment[]> {
  const branches = await fetchBranches.execute(businessId);
  return branches.map(mapBranchFulfillmentEntityToModel);
}

export async function fetchBusinessPaymentMethods(
  businessId: string,
): Promise<BusinessPaymentMethod[]> {
  const methods = await fetchMethods.execute(businessId);
  return methods.map(mapPaymentMethodEntityToModel);
}

export function setBusinessDeliveryEnabled(
  businessId: string,
  ownerId: string,
  enabled: boolean,
): Promise<void> {
  return setDelivery.execute(businessId, ownerId, enabled);
}

export function updateBranchFulfillment(
  branchId: string,
  businessId: string,
  input: Omit<SellerBranchFulfillment, "id" | "branch_name">,
): Promise<void> {
  return updateBranch.execute(branchId, businessId, input);
}

export function setBusinessCashOnDelivery(
  businessId: string,
  ownerId: string,
  enabled: boolean,
): Promise<void> {
  return setCash.execute(businessId, ownerId, enabled);
}

export function createBusinessPaymentMethod(
  businessId: string,
  input: PaymentMethodInput,
): Promise<void> {
  return createMethod.execute(businessId, input);
}

export function updateBusinessPaymentMethod(
  methodId: string,
  businessId: string,
  input: PaymentMethodInput,
): Promise<void> {
  return updateMethod.execute(methodId, businessId, input);
}

export function deleteBusinessPaymentMethod(
  methodId: string,
  businessId: string,
): Promise<void> {
  return deleteMethod.execute(methodId, businessId);
}
