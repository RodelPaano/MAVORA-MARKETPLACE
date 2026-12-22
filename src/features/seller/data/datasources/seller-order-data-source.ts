import { AppConstants } from "@/core/constants/app-constants";
import { fetchSellerBusinesses } from "@/features/seller/data/datasources/seller-management-data-source";
import { AppRpc, AppTables } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import {
  createSignedUrl,
  guardedRpc,
  requireSupabase,
} from "@/core/services/supabase-service";
import type {
  SellerOrder,
  SellerOrderSummary,
} from "@/features/seller/data/models/seller-order.model";
import type { ISellerOrderDataSource } from "@/features/seller/data/datasources/i-seller-order-data-source";

export type { SellerOrder, SellerOrderSummary } from "@/features/seller/data/models/seller-order.model";

type SellerOrderSummaryRecord = Omit<
  SellerOrderSummary,
  "businesses" | "branches"
> & {
  businesses: NonNullable<SellerOrderSummary["businesses"]>[] | null;
  branches: NonNullable<SellerOrderSummary["branches"]>[] | null;
};

type SellerOrderRecord = Omit<SellerOrder, "businesses" | "branches"> & {
  businesses: NonNullable<SellerOrder["businesses"]>[] | null;
  branches: NonNullable<SellerOrder["branches"]>[] | null;
};

/** Supabase operations for seller orders and payment review. */
export class SellerOrderDataSource implements ISellerOrderDataSource {
  async fetchOrders(businessIds: string[]): Promise<SellerOrderSummary[]> {
    try {
      if (!businessIds.length) return [];
      const { data, error } = await requireSupabase()
        .from(AppTables.orders)
        .select(
          "id, order_number, status, payment_status, payment_method, fulfillment_type, total, created_at, businesses!inner(business_name, owner_id), branches(branch_name)",
        )
        .in("business_id", businessIds)
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;
      return ((data ?? []) as SellerOrderSummaryRecord[]).map((record) => ({
        ...record,
        businesses: record.businesses?.[0] ?? null,
        branches: record.branches?.[0] ?? null,
      }));
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchOrder(orderId: string): Promise<SellerOrder | null> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.orders)
        .select(
          "id, order_number, status, payment_status, payment_method, fulfillment_type, total, created_at, delivery_address, businesses(business_name, owner_id), branches(branch_name), order_items(id, product_name, quantity, unit_price, subtotal), order_payments(id, amount, receipt_url, payment_provider, status)",
        )
        .eq("id", orderId)
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;
      const record = data as SellerOrderRecord;
      return {
        ...record,
        businesses: record.businesses?.[0] ?? null,
        branches: record.branches?.[0] ?? null,
      };
    } catch (error) {
      throw mapError(error);
    }
  }

  async getReceiptUrl(storagePath: string): Promise<string> {
    try {
      return await createSignedUrl(
        AppConstants.paymentReceiptsBucket,
        storagePath,
        300,
      );
    } catch (error) {
      throw mapError(error);
    }
  }

  async approveOrder(orderId: string): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.updateOrderStatus, {
        p_order_id: orderId,
        p_new_status: "confirmed",
        p_notes: "Order approved by seller",
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async updateOrderStatus(
    orderId: string,
    newStatus: string,
    notes?: string | null,
  ): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.updateOrderStatus, {
        p_order_id: orderId,
        p_new_status: newStatus,
        p_notes: notes ?? `Order marked ${newStatus} by seller`,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async verifyPayment(paymentId: string, action: "approve" | "reject"): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.verifyOrderPayment, {
        p_order_payment_id: paymentId,
        p_action: action,
        p_admin_notes: null,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }
}

const dataSource = new SellerOrderDataSource();

export async function fetchSellerOrders(
  profileId: string,
): Promise<SellerOrderSummary[]> {
  const businesses = await fetchSellerBusinesses(profileId);
  const businessIds = businesses.map((business) => business.id);
  if (!businessIds.length) return [];
  return dataSource.fetchOrders(businessIds);
}

export async function fetchSellerOrder(orderId: string): Promise<SellerOrder | null> {
  return dataSource.fetchOrder(orderId);
}

export async function getSellerReceiptUrl(storagePath: string): Promise<string> {
  return dataSource.getReceiptUrl(storagePath);
}

export async function approveSellerOrder(orderId: string): Promise<void> {
  await dataSource.approveOrder(orderId);
}

export async function updateSellerOrderStatus(
  orderId: string,
  newStatus: string,
  notes?: string | null,
): Promise<void> {
  await dataSource.updateOrderStatus(orderId, newStatus, notes);
}

export async function verifySellerPayment(
  paymentId: string,
  action: "approve" | "reject",
): Promise<void> {
  await dataSource.verifyPayment(paymentId, action);
}

