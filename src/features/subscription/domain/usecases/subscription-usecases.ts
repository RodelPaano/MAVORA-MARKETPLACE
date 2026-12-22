import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type {
  RenewalContextEntity,
  RenewalPlanEntity,
  SellerSubscriptionEntity,
} from "../entities/seller-subscription.entity";
import type { SubmitRenewalInput } from "../inputs/seller-renewal.inputs";
import type {
  ISellerRenewalRepository,
  ISubscriptionRepository,
} from "../repositories/i-subscription.repository";

export const SUBSCRIPTION_GRACE_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

export function planEndsAt(plan: SellerSubscriptionEntity): Date | null {
  const raw = plan.currentPeriodEnd ?? plan.trialEndsAt;
  if (!raw) return null;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function planDaysLeft(plan: SellerSubscriptionEntity): number | null {
  const end = planEndsAt(plan);
  if (!end) return null;
  return Math.ceil((end.getTime() - Date.now()) / DAY_MS);
}

export function isPlanExpired(plan: SellerSubscriptionEntity): boolean {
  const end = planEndsAt(plan);
  if (!end) return false;
  return end.getTime() < Date.now() - SUBSCRIPTION_GRACE_DAYS * DAY_MS;
}

export function isWorkspaceLocked(plans: SellerSubscriptionEntity[]): boolean {
  return plans.length > 0 && plans.every(isPlanExpired);
}

export class FetchSellerSubscriptionOverviewUseCase {
  constructor(private readonly repository: ISubscriptionRepository) {}
  execute(): Promise<SellerSubscriptionEntity[]> {
    return this.repository.fetchOverview();
  }
}

export class FetchRenewalPlansUseCase {
  constructor(private readonly repository: ISellerRenewalRepository) {}
  execute(): Promise<RenewalPlanEntity[]> {
    return this.repository.fetchPlans();
  }
}

export class FetchRenewalContextUseCase {
  constructor(private readonly repository: ISellerRenewalRepository) {}
  execute(): Promise<RenewalContextEntity> {
    return this.repository.fetchContext();
  }
}

export class SubmitRenewalRequestUseCase {
  constructor(private readonly repository: ISellerRenewalRepository) {}
  async execute(input: SubmitRenewalInput): Promise<void> {
    if (!isUuid(input.businessId)) throw ValidationError("Invalid business.");
    if (!isUuid(input.planId)) throw ValidationError("Choose a valid plan.");
    if (!input.receiptUri.trim()) throw ValidationError("Attach the payment receipt.");
    await this.repository.submitRenewal({
      ...input,
      reference: input.reference.trim(),
    });
  }
}
