import type { ISellerSubscriptionDataSource } from "@/features/subscription/data/datasources/i-seller-subscription-data-source";
import type { ISellerRenewalDataSource } from "@/features/subscription/data/datasources/i-seller-renewal-data-source";
import {
  mapRenewalContextModelToEntity,
  mapRenewalPlanModelToEntity,
  mapSubscriptionOverviewModelToEntity,
} from "@/features/subscription/data/mapper/subscription-mapper";
import type {
  RenewalContextEntity,
  RenewalPlanEntity,
  SellerSubscriptionEntity,
} from "@/features/subscription/domain/entities/seller-subscription.entity";
import type { SubmitRenewalInput } from "@/features/subscription/domain/inputs/seller-renewal.inputs";
import type {
  ISellerRenewalRepository,
  ISubscriptionRepository,
} from "@/features/subscription/domain/repositories/i-subscription.repository";

export class SubscriptionRepositoryImpl implements ISubscriptionRepository {
  constructor(private readonly dataSource: ISellerSubscriptionDataSource) {}

  async fetchOverview(): Promise<SellerSubscriptionEntity[]> {
    const models = await this.dataSource.fetchOverview();
    return models.map(mapSubscriptionOverviewModelToEntity);
  }
}

export class SellerRenewalRepositoryImpl implements ISellerRenewalRepository {
  constructor(private readonly dataSource: ISellerRenewalDataSource) {}

  async fetchPlans(): Promise<RenewalPlanEntity[]> {
    const models = await this.dataSource.fetchPlans();
    return models.map(mapRenewalPlanModelToEntity);
  }

  async fetchContext(): Promise<RenewalContextEntity> {
    const model = await this.dataSource.fetchContext();
    return mapRenewalContextModelToEntity(model);
  }

  async submitRenewal(input: SubmitRenewalInput): Promise<void> {
    const { imageUploadService } = await import(
      "@/core/services/image/image-upload-service"
    );
    const path = await imageUploadService.uploadCustomerPaymentReceipt(
      input.receiptUri,
      input.businessId,
      input.receiptFileName,
      input.receiptMimeType,
    );
    await this.dataSource.submit({
      businessId: input.businessId,
      planId: input.planId,
      receiptPath: path,
      reference: input.reference,
    });
  }
}
