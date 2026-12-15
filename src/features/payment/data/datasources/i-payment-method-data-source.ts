import type {
  BusinessPaymentMethod,
  SellerBranchFulfillment,
} from "@/features/payment/data/models/payment-method.model";
import type { PaymentMethodInput } from "@/features/payment/domain/inputs/payment-method.inputs";

/** Seller payment and fulfillment settings contract. */
export interface IPaymentMethodDataSource {
  fetchBranches(businessId: string): Promise<SellerBranchFulfillment[]>;
  fetchMethods(businessId: string): Promise<BusinessPaymentMethod[]>;
  setDeliveryEnabled(
    businessId: string,
    ownerId: string,
    enabled: boolean,
  ): Promise<void>;
  updateBranchFulfillment(
    branchId: string,
    businessId: string,
    input: Omit<SellerBranchFulfillment, "id" | "branch_name">,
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
