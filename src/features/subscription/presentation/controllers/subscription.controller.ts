import { SellerRenewalDataSource } from "@/features/subscription/data/datasources/seller-renewal-data-source";
import { SellerSubscriptionDataSource } from "@/features/subscription/data/datasources/seller-subscription-data-source";
import {
  mapRenewalContextEntityToModel,
  mapRenewalPlanEntityToModel,
  mapSubscriptionOverviewEntityToModel,
} from "@/features/subscription/data/mapper/subscription-mapper";
import type {
  RenewalContext,
  RenewalPlan,
} from "@/features/subscription/data/models/seller-renewal.model";
import type { SellerSubscriptionOverview } from "@/features/subscription/data/models/seller-subscription.model";
import {
  SellerRenewalRepositoryImpl,
  SubscriptionRepositoryImpl,
} from "@/features/subscription/data/repositories/subscription.repository.impl";
import type { SubmitRenewalInput } from "@/features/subscription/domain/inputs/seller-renewal.inputs";
import {
  FetchRenewalContextUseCase,
  FetchRenewalPlansUseCase,
  FetchSellerSubscriptionOverviewUseCase,
  SubmitRenewalRequestUseCase,
  isPlanExpired,
  isWorkspaceLocked,
  planDaysLeft,
  planEndsAt,
} from "@/features/subscription/domain/usecases/subscription-usecases";

export type {
  RenewalContext,
  RenewalPlan,
} from "@/features/subscription/data/models/seller-renewal.model";
export type { SellerSubscriptionOverview } from "@/features/subscription/data/models/seller-subscription.model";
export { isPlanExpired, isWorkspaceLocked, planDaysLeft, planEndsAt };

const overviewUseCase = new FetchSellerSubscriptionOverviewUseCase(
  new SubscriptionRepositoryImpl(new SellerSubscriptionDataSource()),
);
const renewalRepository = new SellerRenewalRepositoryImpl(
  new SellerRenewalDataSource(),
);
const plansUseCase = new FetchRenewalPlansUseCase(renewalRepository);
const contextUseCase = new FetchRenewalContextUseCase(renewalRepository);
const submitUseCase = new SubmitRenewalRequestUseCase(renewalRepository);

export async function fetchSellerSubscriptionOverview(): Promise<
  SellerSubscriptionOverview[]
> {
  const plans = await overviewUseCase.execute();
  return plans.map(mapSubscriptionOverviewEntityToModel);
}

export async function fetchRenewalPlans(): Promise<RenewalPlan[]> {
  const plans = await plansUseCase.execute();
  return plans.map(mapRenewalPlanEntityToModel);
}

export async function fetchRenewalContext(): Promise<RenewalContext> {
  const context = await contextUseCase.execute();
  return mapRenewalContextEntityToModel(context);
}

export function submitRenewalRequest(input: SubmitRenewalInput): Promise<void> {
  return submitUseCase.execute(input);
}
