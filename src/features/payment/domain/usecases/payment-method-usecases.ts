import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type {
  BusinessPaymentMethodEntity,
  SellerBranchFulfillmentEntity,
  SellerPaymentBusinessEntity,
} from "../entities/payment-method.entity";
import type {
  BranchFulfillmentInput,
  PaymentMethodInput,
} from "../inputs/payment-method.inputs";
import type { IPaymentMethodRepository } from "../repositories/i-payment-method.repository";

function assertId(value: string, label: string): void {
  if (!isUuid(value)) throw ValidationError(`Invalid ${label}.`);
}

function validateMethod(input: PaymentMethodInput): PaymentMethodInput {
  const provider = input.provider.trim();
  if (!provider) throw ValidationError("Choose a payment provider.");
  return {
    provider,
    account_name: input.account_name?.trim() || null,
    account_number: input.account_number?.trim() || null,
    qr_storage_path: input.qr_storage_path?.trim() || null,
    is_enabled: Boolean(input.is_enabled),
  };
}

export class FetchSellerPaymentBusinessesUseCase {
  constructor(private readonly repository: IPaymentMethodRepository) {}
  execute(ownerId: string): Promise<SellerPaymentBusinessEntity[]> {
    assertId(ownerId, "account");
    return this.repository.fetchBusinesses(ownerId);
  }
}

export class FetchBusinessBranchesUseCase {
  constructor(private readonly repository: IPaymentMethodRepository) {}
  execute(businessId: string): Promise<SellerBranchFulfillmentEntity[]> {
    assertId(businessId, "business");
    return this.repository.fetchBranches(businessId);
  }
}

export class FetchBusinessPaymentMethodsUseCase {
  constructor(private readonly repository: IPaymentMethodRepository) {}
  execute(businessId: string): Promise<BusinessPaymentMethodEntity[]> {
    assertId(businessId, "business");
    return this.repository.fetchMethods(businessId);
  }
}

export class SetBusinessDeliveryEnabledUseCase {
  constructor(private readonly repository: IPaymentMethodRepository) {}
  async execute(
    businessId: string,
    ownerId: string,
    enabled: boolean,
  ): Promise<void> {
    assertId(businessId, "business");
    assertId(ownerId, "account");
    await this.repository.setDeliveryEnabled(businessId, ownerId, enabled);
  }
}

export class UpdateBranchFulfillmentUseCase {
  constructor(private readonly repository: IPaymentMethodRepository) {}
  async execute(
    branchId: string,
    businessId: string,
    input: BranchFulfillmentInput,
  ): Promise<void> {
    assertId(branchId, "branch");
    assertId(businessId, "business");
    const feeValue =
      typeof input.delivery_fee === "string"
        ? input.delivery_fee.trim()
        : input.delivery_fee;
    if (
      feeValue === "" ||
      !Number.isFinite(Number(feeValue)) ||
      Number(feeValue) < 0 ||
      Number(feeValue) > 99999999.99
    ) {
      throw ValidationError("Delivery fee must be zero or a positive amount.");
    }
    await this.repository.updateBranchFulfillment(branchId, businessId, {
      ...input,
      delivery_fee: Number(feeValue),
    });
  }
}

export class SetBusinessCashOnDeliveryUseCase {
  constructor(private readonly repository: IPaymentMethodRepository) {}
  async execute(
    businessId: string,
    ownerId: string,
    enabled: boolean,
  ): Promise<void> {
    assertId(businessId, "business");
    assertId(ownerId, "account");
    await this.repository.setCashOnDelivery(businessId, ownerId, enabled);
  }
}

export class CreateBusinessPaymentMethodUseCase {
  constructor(private readonly repository: IPaymentMethodRepository) {}
  async execute(businessId: string, input: PaymentMethodInput): Promise<void> {
    assertId(businessId, "business");
    await this.repository.createMethod(businessId, validateMethod(input));
  }
}

export class UpdateBusinessPaymentMethodUseCase {
  constructor(private readonly repository: IPaymentMethodRepository) {}
  async execute(
    methodId: string,
    businessId: string,
    input: PaymentMethodInput,
  ): Promise<void> {
    assertId(methodId, "payment method");
    assertId(businessId, "business");
    await this.repository.updateMethod(methodId, businessId, validateMethod(input));
  }
}

export class DeleteBusinessPaymentMethodUseCase {
  constructor(private readonly repository: IPaymentMethodRepository) {}
  async execute(methodId: string, businessId: string): Promise<void> {
    assertId(methodId, "payment method");
    assertId(businessId, "business");
    await this.repository.deleteMethod(methodId, businessId);
  }
}
