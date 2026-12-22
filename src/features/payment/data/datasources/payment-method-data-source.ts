import { AppTables } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { requireSupabase } from "@/core/services/supabase-service";
import { SellerManagementDataSource } from "@/features/seller/data/datasources/seller-management-data-source";

import type {
  SellerPaymentBusiness,
  SellerBranchFulfillment,
  BusinessPaymentMethod,
} from "@/features/payment/data/models/payment-method.model";
import type { PaymentMethodInput } from "@/features/payment/domain/inputs/payment-method.inputs";
import type { IPaymentMethodDataSource } from "@/features/payment/data/datasources/i-payment-method-data-source";

export type {
  SellerPaymentBusiness,
  SellerBranchFulfillment,
  BusinessPaymentMethod,
} from "@/features/payment/data/models/payment-method.model";
export type { PaymentMethodInput } from "@/features/payment/domain/inputs/payment-method.inputs";

/** Supabase operations for seller payment and fulfillment settings. */
export class PaymentMethodDataSource implements IPaymentMethodDataSource {
  async fetchBusinesses(ownerId: string): Promise<SellerPaymentBusiness[]> {
    try {
      const businesses = await sellerManagementDataSource.fetchBusinesses(ownerId);
      return businesses.map((business) => ({
        id: business.id,
        owner_id: business.ownerId,
        business_name: business.name,
        cod_enabled: business.codEnabled,
        delivery_enabled: business.deliveryEnabled,
        status: business.status,
      }));
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchBranches(businessId: string): Promise<SellerBranchFulfillment[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.branches)
        .select("id, branch_name, delivery_enabled, delivery_fee, pickup_enabled")
        .eq("business_id", businessId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return (data ?? []) as SellerBranchFulfillment[];
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchMethods(businessId: string): Promise<BusinessPaymentMethod[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.businessPaymentMethods)
        .select(
          "id, business_id, provider, account_name, account_number, qr_storage_path, is_enabled",
        )
        .eq("business_id", businessId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return (data ?? []) as BusinessPaymentMethod[];
    } catch (error) {
      throw mapError(error);
    }
  }

  async setDeliveryEnabled(
    businessId: string,
    ownerId: string,
    enabled: boolean,
  ): Promise<void> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.businesses)
        .update({ delivery_enabled: enabled })
        .eq("id", businessId)
        .eq("owner_id", ownerId)
        .select("id")
        .single();

      if (error) throw error;
      if (!data) throw new Error("Delivery settings could not be saved.");
    } catch (error) {
      throw mapError(error);
    }
  }

  async updateBranchFulfillment(
    branchId: string,
    businessId: string,
    input: Omit<SellerBranchFulfillment, "id" | "branch_name">,
  ): Promise<void> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.branches)
        .update({
          delivery_enabled: input.delivery_enabled,
          delivery_fee: Math.round(Number(input.delivery_fee) * 100) / 100,
          pickup_enabled: input.pickup_enabled,
        })
        .eq("id", branchId)
        .eq("business_id", businessId)
        .select("id")
        .single();

      if (error) throw error;
      if (!data) throw new Error("Branch fulfillment settings could not be saved.");
    } catch (error) {
      throw mapError(error);
    }
  }

  async setCashOnDelivery(
    businessId: string,
    ownerId: string,
    enabled: boolean,
  ): Promise<void> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.businesses)
        .update({ cod_enabled: enabled })
        .eq("id", businessId)
        .eq("owner_id", ownerId)
        .select("id")
        .single();

      if (error) throw error;
      if (!data) throw new Error("Cash-on-delivery settings could not be saved.");
    } catch (error) {
      throw mapError(error);
    }
  }

  async createMethod(businessId: string, input: PaymentMethodInput): Promise<void> {
    try {
      const { error } = await requireSupabase()
        .from(AppTables.businessPaymentMethods)
        .insert({ business_id: businessId, ...input });

      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async updateMethod(
    methodId: string,
    businessId: string,
    input: PaymentMethodInput,
  ): Promise<void> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.businessPaymentMethods)
        .update(input)
        .eq("id", methodId)
        .eq("business_id", businessId)
        .select("id")
        .single();

      if (error) throw error;
      if (!data) throw new Error("The wallet settings could not be updated.");
    } catch (error) {
      throw mapError(error);
    }
  }

  async deleteMethod(methodId: string, businessId: string): Promise<void> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.businessPaymentMethods)
        .delete()
        .eq("id", methodId)
        .eq("business_id", businessId)
        .select("id")
        .single();

      if (error) throw error;
      if (!data) throw new Error("The wallet could not be removed.");
    } catch (error) {
      throw mapError(error);
    }
  }
}

const dataSource = new PaymentMethodDataSource();
const sellerManagementDataSource = new SellerManagementDataSource();

export async function fetchSellerPaymentBusinesses(
  ownerId: string,
): Promise<SellerPaymentBusiness[]> {
  return dataSource.fetchBusinesses(ownerId);
}

export async function fetchBusinessBranches(
  businessId: string,
): Promise<SellerBranchFulfillment[]> {
  return dataSource.fetchBranches(businessId);
}

export async function fetchBusinessPaymentMethods(
  businessId: string,
): Promise<BusinessPaymentMethod[]> {
  return dataSource.fetchMethods(businessId);
}

export async function setBusinessDeliveryEnabled(
  businessId: string,
  ownerId: string,
  enabled: boolean,
): Promise<void> {
  await dataSource.setDeliveryEnabled(businessId, ownerId, enabled);
}

export async function updateBranchFulfillment(
  branchId: string,
  businessId: string,
  input: Omit<SellerBranchFulfillment, "id" | "branch_name">,
): Promise<void> {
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
    throw new Error("Delivery fee must be zero or a positive amount.");
  }
  await dataSource.updateBranchFulfillment(branchId, businessId, input);
}

export async function setBusinessCashOnDelivery(
  businessId: string,
  ownerId: string,
  enabled: boolean,
): Promise<void> {
  await dataSource.setCashOnDelivery(businessId, ownerId, enabled);
}

export async function createBusinessPaymentMethod(
  businessId: string,
  input: PaymentMethodInput,
): Promise<void> {
  await dataSource.createMethod(businessId, input);
}

export async function updateBusinessPaymentMethod(
  methodId: string,
  businessId: string,
  input: PaymentMethodInput,
): Promise<void> {
  await dataSource.updateMethod(methodId, businessId, input);
}

export async function deleteBusinessPaymentMethod(
  methodId: string,
  businessId: string,
): Promise<void> {
  await dataSource.deleteMethod(methodId, businessId);
}
