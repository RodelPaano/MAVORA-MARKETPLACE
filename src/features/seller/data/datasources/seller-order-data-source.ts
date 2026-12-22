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

type CustomerProfile = { full_name: string; phone_number: string | null };

type SellerOrderSummaryRecord = Omit<
  SellerOrderSummary,
  "businesses" | "branches" | "profiles"
> & {
  businesses: NonNullable<SellerOrderSummary["businesses"]>[] | null;
  branches: NonNullable<SellerOrderSummary["branches"]>[] | null;
  profiles: NonNullable<SellerOrderSummary["profiles"]>[] | null;
};

type SellerOrderRecord = Omit<SellerOrder, "businesses" | "branches" | "profiles"> & {
  businesses: NonNullable<SellerOrder["businesses"]>[] | null;
  branches: NonNullable<SellerOrder["branches"]>[] | null;
  profiles: NonNullable<SellerOrder["profiles"]>[] | null;
};

type CustomerProfileRow = {
  id: string;
  full_name: string | null;
  phone_number: string | null;
};

/** Supabase operations for seller orders and payment review. */
export class SellerOrderDataSource implements ISellerOrderDataSource {
  /**
   * Load customer profiles (name and phone) for the given customer IDs.
   * Uses the seller RPC first, then falls back to a direct profiles read.
   */
  private async fetchCustomerProfileMap(
    customerIds: string[],
    businessIds: string[] = [],
  ): Promise<Map<string, CustomerProfile>> {
    const uniqueIds = [
      ...new Set(customerIds.filter((id): id is string => Boolean(id))),
    ];
    const map = new Map<string, CustomerProfile>();
    if (!uniqueIds.length) return map;

    const wanted = new Set(uniqueIds);
    const useName = (id: string, fullName: string | null | undefined, phone: string | null = null) => {
      const name = fullName?.trim();
      // Skip empty names and the generic placeholder from get_business_customers.
      if (id && name && name !== "Customer") {
        map.set(id, { full_name: name, phone_number: phone });
      }
    };

    // Path 1: dedicated seller RPC (created by migration 0084).
    if (map.size < wanted.size) {
      try {
        const { data, error } = await requireSupabase().rpc(
          AppRpc.getSellerCustomerProfiles,
          { p_customer_ids: uniqueIds },
        );
        if (!error && Array.isArray(data)) {
          for (const row of data as CustomerProfileRow[]) {
            useName(row.id, row.full_name, row.phone_number);
          }
        }
      } catch {
        // RPC missing or failed; try the next path.
      }
    }

    // Path 2: existing get_business_customers RPC (migration 0075). It already
    // exists in the database, runs as definer, and returns real profile names
    // for the seller's own businesses. No migration is needed for this path.
    if (map.size < wanted.size && businessIds.length > 0) {
      try {
        const { data, error } = await requireSupabase().rpc(
          AppRpc.getBusinessCustomers,
          { p_business_ids: businessIds, p_limit: 200 },
        );
        if (!error && Array.isArray(data)) {
          for (const row of data as {
            customer_id: string;
            full_name: string | null;
          }[]) {
            if (wanted.has(row.customer_id)) {
              useName(row.customer_id, row.full_name);
            }
          }
        }
      } catch {
        // Try the direct read below.
      }
    }

    // Path 3: direct profiles read (works when RLS permits the seller).
    if (map.size < wanted.size) {
      try {
        const { data } = await requireSupabase()
          .from(AppTables.profiles)
          .select("id, full_name, phone_number")
          .in("id", uniqueIds);
        for (const row of (data ?? []) as CustomerProfileRow[]) {
          useName(row.id, row.full_name, row.phone_number);
        }
      } catch {
        // Ignore; caller shows a safe fallback when a name is missing.
      }
    }

    return map;
  }

  async fetchOrders(businessIds: string[]): Promise<SellerOrderSummary[]> {
    try {
      if (!businessIds.length) return [];
      const { data, error } = await requireSupabase()
        .from(AppTables.orders)
        .select(
          "id, order_number, status, payment_status, payment_method, fulfillment_type, total, created_at, customer_id, businesses!inner(business_name, owner_id), branches(branch_name)",
        )
        .in("business_id", businessIds)
        .order("created_at", { ascending: false })
        .limit(500);

      if (error) throw error;
      const orders = ((data ?? []) as SellerOrderSummaryRecord[]).map((record) => ({
        ...record,
        businesses: Array.isArray(record.businesses) ? record.businesses?.[0] ?? null : record.businesses,
        branches: Array.isArray(record.branches) ? record.branches?.[0] ?? null : record.branches,
        profiles: null,
      })) as (SellerOrderSummary & { profiles: CustomerProfile | null })[];

      const profileMap = await this.fetchCustomerProfileMap(
        orders.map((order) => order.customer_id),
        businessIds,
      );
      for (const order of orders) {
        const profile = profileMap.get(order.customer_id);
        if (profile) order.profiles = profile;
      }

      return orders;
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchOrder(orderId: string): Promise<SellerOrder | null> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.orders)
        .select(
          "id, order_number, status, payment_status, payment_method, fulfillment_type, total, created_at, delivery_address, customer_id, business_id, businesses(business_name, owner_id), branches(branch_name), order_items(id, product_name, quantity, unit_price, subtotal), order_payments(id, amount, receipt_url, payment_provider, status)",
        )
        .eq("id", orderId)
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;
      const record = data as SellerOrderRecord & { business_id?: string | null };
      const order = {
        ...record,
        businesses: Array.isArray(record.businesses) ? record.businesses?.[0] ?? null : record.businesses,
        branches: Array.isArray(record.branches) ? record.branches?.[0] ?? null : record.branches,
        profiles: null,
      } as SellerOrder & { profiles: CustomerProfile | null };

      if (order.customer_id) {
        const profileMap = await this.fetchCustomerProfileMap(
          [order.customer_id],
          record.business_id ? [record.business_id] : [],
        );
        const profile = profileMap.get(order.customer_id);
        if (profile) order.profiles = profile;
      }

      return order;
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

  async getCustomerIdPhotoUrl(customerId: string): Promise<string | null> {
    const photos = await this.getCustomerVerificationPhotos(customerId);
    return photos.idPhotoUrl;
  }

  /**
   * Return signed URLs for the customer's ID photo and live selfie.
   * Files are named `id-*.jpg` and `selfie-*.jpg`. Legacy files without a
   * prefix are treated as ID photos.
   */
  async getCustomerVerificationPhotos(
    customerId: string,
  ): Promise<{ idPhotoUrl: string | null; selfieUrl: string | null }> {
    try {
      const { data: files, error } = await requireSupabase()
        .storage
        .from("age-verification-ids")
        .list(customerId, { limit: 50, sortBy: { column: "created_at", order: "desc" } });
      if (error || !files || files.length === 0) {
        return { idPhotoUrl: null, selfieUrl: null };
      }
      const latestId = files.find((file) => !file.name.startsWith("selfie"));
      const latestSelfie = files.find((file) => file.name.startsWith("selfie"));
      const [idPhotoUrl, selfieUrl] = await Promise.all([
        latestId
          ? createSignedUrl("age-verification-ids", `${customerId}/${latestId.name}`, 300)
          : Promise.resolve(null),
        latestSelfie
          ? createSignedUrl("age-verification-ids", `${customerId}/${latestSelfie.name}`, 300)
          : Promise.resolve(null),
      ]);
      return { idPhotoUrl, selfieUrl };
    } catch {
      return { idPhotoUrl: null, selfieUrl: null };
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
