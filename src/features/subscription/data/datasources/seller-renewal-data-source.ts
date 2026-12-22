import { AppRpc, AppTables } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import {
  guardedRpc,
  requireSupabase,
  requireUserId,
} from "@/core/services/supabase-service";
import type {
  RenewalContext,
  RenewalPlan,
} from "@/features/subscription/data/models/seller-renewal.model";

export type { RenewalContext, RenewalPlan } from "@/features/subscription/data/models/seller-renewal.model";
import type { ISellerRenewalDataSource } from "@/features/subscription/data/datasources/i-seller-renewal-data-source";

type PlanRow = {
  id: string;
  plan_name: string;
  description: string | null;
  monthly_price: number | string;
  trial_days: number | null;
  features: unknown;
  business_limit: number | null;
  branch_limit: number | null;
  staff_limit: number | null;
  product_limit: number | null;
  product_image_limit: number | null;
};

function toFeatures(value: unknown): string[] {
  return Array.isArray(value) && value.every((item): item is string => typeof item === "string")
    ? value
    : [];
}

/** Supabase operations for seller subscription renewal. */
export class SellerRenewalDataSource implements ISellerRenewalDataSource {
  async fetchPlans(): Promise<RenewalPlan[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.subscriptionPlans)
        .select(
          "id, plan_name, description, monthly_price, trial_days, features, business_limit, branch_limit, staff_limit, product_limit, product_image_limit",
        )
        .eq("is_active", true)
        .order("monthly_price", { ascending: true });
      if (error) throw error;
      return ((data ?? []) as PlanRow[]).map((row) => ({
        id: row.id,
        name: row.plan_name,
        description: row.description,
        monthlyPrice: Number(row.monthly_price),
        trialDays: row.trial_days ?? 0,
        features: toFeatures(row.features),
        businessLimit: row.business_limit,
        branchLimit: row.branch_limit,
        staffLimit: row.staff_limit,
        productLimit: row.product_limit,
        productImageLimit: row.product_image_limit,
      }));
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchContext(): Promise<RenewalContext> {
    try {
      const userId = await requireUserId();
      const client = requireSupabase();

      const { data: business, error: businessError } = await client
        .from(AppTables.businesses)
        .select("id, business_name")
        .eq("owner_id", userId)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      if (businessError) throw businessError;

      if (!business) {
        throw new Error(
          "No shop is linked to your account yet. Apply as a seller first.",
        );
      }

      const businessId = (business as { id: string }).id;

      const { data: subscription } = await client
        .from(AppTables.subscriptions)
        .select("plan_id, status, current_period_end")
        .eq("business_id", businessId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      const sub = subscription as
        | { plan_id: string | null; status: string | null; current_period_end: string | null }
        | null;

      let currentPlanName: string | null = null;
      if (sub?.plan_id) {
        const { data: plan } = await client
          .from(AppTables.subscriptionPlans)
          .select("plan_name")
          .eq("id", sub.plan_id)
          .maybeSingle();
        currentPlanName = (plan as { plan_name: string } | null)?.plan_name ?? null;
      }

      const { data: pending } = await client
        .from(AppTables.subscriptionPayments)
        .select("id, amount, created_at, plan_id")
        .eq("business_id", businessId)
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      const pendingRow = pending as
        | { id: string; amount: number | string; created_at: string; plan_id: string | null }
        | null;

      let pendingPlanName: string | null = null;
      if (pendingRow?.plan_id) {
        const { data: plan } = await client
          .from(AppTables.subscriptionPlans)
          .select("plan_name")
          .eq("id", pendingRow.plan_id)
          .maybeSingle();
        pendingPlanName = (plan as { plan_name: string } | null)?.plan_name ?? null;
      }

      return {
        businessId,
        businessName: (business as { business_name: string }).business_name,
        currentPlanId: sub?.plan_id ?? null,
        currentPlanName,
        currentStatus: sub?.status ?? null,
        currentPeriodEnd: sub?.current_period_end ?? null,
        pendingPayment: pendingRow
          ? {
              id: pendingRow.id,
              planName: pendingPlanName,
              amount: Number(pendingRow.amount),
              createdAt: pendingRow.created_at,
            }
          : null,
      };
    } catch (error) {
      throw mapError(error);
    }
  }

  async submit(input: {
    businessId: string;
    planId: string;
    receiptPath: string;
    reference: string;
  }): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.submitSubscriptionRenewal, {
        p_business_id: input.businessId,
        p_plan_id: input.planId,
        p_receipt_path: input.receiptPath,
        p_reference: input.reference.trim() || null,
        p_payment_method: "gcash",
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }
}

const dataSource = new SellerRenewalDataSource();

/** Plans a seller may choose. */
export async function fetchRenewalPlans(): Promise<RenewalPlan[]> {
  return dataSource.fetchPlans();
}

/** The seller's business, its current plan and any payment still in review. */
export async function fetchRenewalContext(): Promise<RenewalContext> {
  return dataSource.fetchContext();
}

/** Uploads the receipt image and records the renewal request. */
export async function submitRenewalRequest(input: {
  businessId: string;
  planId: string;
  receiptUri: string;
  receiptFileName?: string | null;
  receiptMimeType?: string | null;
  reference: string;
}): Promise<void> {
  const { imageUploadService } = await import(
    "@/core/services/image/image-upload-service"
  );
  const path = await imageUploadService.uploadCustomerPaymentReceipt(
    input.receiptUri,
    input.businessId,
    input.receiptFileName,
    input.receiptMimeType,
  );
  await dataSource.submit({
    businessId: input.businessId,
    planId: input.planId,
    receiptPath: path,
    reference: input.reference,
  });
}

