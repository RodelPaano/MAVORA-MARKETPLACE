import type {
  BusinessPaymentMethodEntity,
  SellerBranchFulfillmentEntity,
  SellerPaymentBusinessEntity,
} from "../entities/payment-method.entity";
import type {
  BranchFulfillmentInput,
  PaymentMethodInput,
} from "../inputs/payment-method.inputs";

export interface IPaymentMethodRepository {
  fetchBusinesses(ownerId: string): Promise<SellerPaymentBusinessEntity[]>;
  fetchBranches(businessId: string): Promise<SellerBranchFulfillmentEntity[]>;
  fetchMethods(businessId: string): Promise<BusinessPaymentMethodEntity[]>;
  setDeliveryEnabled(
    businessId: string,
    ownerId: string,
    enabled: boolean,
  ): Promise<void>;
  updateBranchFulfillment(
    branchId: string,
    businessId: string,
    input: BranchFulfillmentInput,
  ): Promise<void>;
  setCashOnDelivery(
    businessId: string,
    ownerId: string,
    enabled: boolean,
  ): Promise<void>;
  createMethod(businessId: string, input: PaymentMethodInput): Promise<void>;
  updateMethod(
    methodId: string,
    businessId: string,
    input: PaymentMethodInput,
  ): Promise<void>;
  deleteMethod(methodId: string, businessId: string): Promise<void>;
}
