import { AppRpc } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { guardedRpc } from "@/core/services/supabase-service";
import type { SellerSubscriptionOverview } from "@/features/subscription/data/models/seller-subscription.model";

export type { SellerSubscriptionOverview } from "@/features/subscription/data/models/seller-subscription.model";
import type { ISellerSubscriptionDataSource } from "@/features/subscription/data/datasources/i-seller-subscription-data-source";

type SellerSubscriptionOverviewRecord = {
  business_id: string;
  business_name: string;
  plan_id: string;
  plan_name: string;
  description: string | null;
  monthly_price: number | string;
  features: unknown;
  business_limit: number | null;
  branch_limit: number | null;
  staff_limit: number | null;
  product_limit: number | null;
  product_image_limit: number | null;
  status: string;
  trial_ends_at: string | null;
  current_period_end: string | null;
};

function mapOverview(
  record: SellerSubscriptionOverviewRecord,
): SellerSubscriptionOverview {
  return {
    businessId: record.business_id,
    businessName: record.business_name,
    planId: record.plan_id,
    planName: record.plan_name,
    description: record.description,
    monthlyPrice: Number(record.monthly_price),
    features:
      Array.isArray(record.features) &&
      record.features.every((feature): feature is string => typeof feature === "string")
        ? record.features
        : [],
    businessLimit: record.business_limit,
    branchLimit: record.branch_limit,
    staffLimit: record.staff_limit,
    productLimit: record.product_limit,
    productImageLimit: record.product_image_limit,
    status: record.status,
    trialEndsAt: record.trial_ends_at,
    currentPeriodEnd: record.current_period_end,
  };
}

/** Supabase operations for the seller subscription overview. */
export class SellerSubscriptionDataSource implements ISellerSubscriptionDataSource {
  async fetchOverview(): Promise<SellerSubscriptionOverview[]> {
    try {
      const { data, error } = await guardedRpc(
        AppRpc.getSellerSubscriptionOverview,
      );
      if (error) throw error;
      return ((data ?? []) as SellerSubscriptionOverviewRecord[]).map(mapOverview);
    } catch (error) {
      throw mapError(error);
    }
  }
}

const DAY_MS = 24 * 60 * 60 * 1000;
const dataSource = new SellerSubscriptionDataSource();

/** The date the plan stops working, or null when it has no end date. */
export function planEndsAt(plan: SellerSubscriptionOverview): Date | null {
  const raw = plan.currentPeriodEnd ?? plan.trialEndsAt;
  if (!raw) return null;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Whole days left in the plan. Negative when the plan already ended. */
export function planDaysLeft(plan: SellerSubscriptionOverview): number | null {
  const end = planEndsAt(plan);
  if (!end) return null;
  return Math.ceil((end.getTime() - Date.now()) / DAY_MS);
}

/**
 * Mirrors the database rule: a plan works while its period end is not more
 * than 7 days in the past. After that the seller must renew.
 */
export function isPlanExpired(plan: SellerSubscriptionOverview): boolean {
  const end = planEndsAt(plan);
  if (!end) return false;
  return end.getTime() < Date.now() - 7 * DAY_MS;
}

/** True when every business of this seller has an expired plan. */
export function isWorkspaceLocked(
  plans: SellerSubscriptionOverview[],
): boolean {
  return plans.length > 0 && plans.every(isPlanExpired);
}

export async function fetchSellerSubscriptionOverview(): Promise<
  SellerSubscriptionOverview[]
> {
  return dataSource.fetchOverview();
}

