import type { IPaymentMethodDataSource } from "@/features/payment/data/datasources/i-payment-method-data-source";
import {
  mapBranchFulfillmentModelToEntity,
  mapPaymentMethodModelToEntity,
  mapSellerPaymentBusinessModelToEntity,
} from "@/features/payment/data/mapper/payment-method.mapper";
import type {
  BusinessPaymentMethodEntity,
  SellerBranchFulfillmentEntity,
  SellerPaymentBusinessEntity,
} from "@/features/payment/domain/entities/payment-method.entity";
import type {
  BranchFulfillmentInput,
  PaymentMethodInput,
} from "@/features/payment/domain/inputs/payment-method.inputs";
import type { IPaymentMethodRepository } from "@/features/payment/domain/repositories/i-payment-method.repository";

export class PaymentMethodRepositoryImpl implements IPaymentMethodRepository {
  constructor(private readonly dataSource: IPaymentMethodDataSource) {}

  async fetchBusinesses(ownerId: string): Promise<SellerPaymentBusinessEntity[]> {
    const models = await this.dataSource.fetchBusinesses(ownerId);
    return models.map(mapSellerPaymentBusinessModelToEntity);
  }

  async fetchBranches(
    businessId: string,
  ): Promise<SellerBranchFulfillmentEntity[]> {
    const models = await this.dataSource.fetchBranches(businessId);
    return models.map(mapBranchFulfillmentModelToEntity);
  }

  async fetchMethods(businessId: string): Promise<BusinessPaymentMethodEntity[]> {
    const models = await this.dataSource.fetchMethods(businessId);
    return models.map(mapPaymentMethodModelToEntity);
  }

  setDeliveryEnabled(
    businessId: string,
    ownerId: string,
    enabled: boolean,
  ): Promise<void> {
    return this.dataSource.setDeliveryEnabled(businessId, ownerId, enabled);
  }

  updateBranchFulfillment(
    branchId: string,
    businessId: string,
    input: BranchFulfillmentInput,
  ): Promise<void> {
    return this.dataSource.updateBranchFulfillment(branchId, businessId, input);
  }

  setCashOnDelivery(
    businessId: string,
    ownerId: string,
    enabled: boolean,
  ): Promise<void> {
    return this.dataSource.setCashOnDelivery(businessId, ownerId, enabled);
  }

  createMethod(businessId: string, input: PaymentMethodInput): Promise<void> {
    return this.dataSource.createMethod(businessId, input);
  }

  updateMethod(
    methodId: string,
    businessId: string,
    input: PaymentMethodInput,
  ): Promise<void> {
    return this.dataSource.updateMethod(methodId, businessId, input);
  }

  deleteMethod(methodId: string, businessId: string): Promise<void> {
    return this.dataSource.deleteMethod(methodId, businessId);
  }
}
