import type {
  RenewalContextEntity,
  RenewalPlanEntity,
  SellerSubscriptionEntity,
} from "../entities/seller-subscription.entity";
import type { SubmitRenewalInput } from "../inputs/seller-renewal.inputs";

export interface ISubscriptionRepository {
  fetchOverview(): Promise<SellerSubscriptionEntity[]>;
}

export interface ISellerRenewalRepository {
  fetchPlans(): Promise<RenewalPlanEntity[]>;
  fetchContext(): Promise<RenewalContextEntity>;
  submitRenewal(input: SubmitRenewalInput): Promise<void>;
}
