import { AppRpc, AppTables } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { requireSupabase } from "@/core/services/supabase-service";
import type { ISellerReviewDataSource } from "@/features/seller/data/datasources/i-seller-review-data-source";
import type { SellerReviewModel } from "@/features/seller/data/models/seller-review.model";

type RawReviewRow = {
  id: string;
  product_id: string;
  business_id: string;
  customer_id: string;
  rating: number | string;
  feedback: string | null;
  created_at: string;
};

type RawCustomerRow = {
  customer_id: string;
  full_name: string | null;
};

type RawProductRow = {
  id: string;
  name: string | null;
};

type RawProfileRow = {
  id: string;
  full_name: string | null;
};

/**
 * Read-only seller operations for product reviews.
 * Sellers can only SELECT reviews. UPDATE / DELETE stay with the reviewer
 * (customers) and admins by RLS policy.
 */
export class SellerReviewDataSource implements ISellerReviewDataSource {
  async fetchReviews(businessIds: string[]): Promise<SellerReviewModel[]> {
    try {
      if (!businessIds.length) return [];
      const client = requireSupabase();

      const { data, error } = await client
        .from(AppTables.productReviews)
        .select("id, product_id, business_id, customer_id, rating, feedback, created_at")
        .in("business_id", businessIds)
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;

      const rows = (data ?? []) as RawReviewRow[];
      if (!rows.length) return [];

      const productIds = [...new Set(rows.map((row) => row.product_id).filter(Boolean))];
      const customerIds = [...new Set(rows.map((row) => row.customer_id).filter(Boolean))];

      // Product names (seller can read products of their own businesses).
      const productNames = new Map<string, string>();
      try {
        const { data: products } = await client
          .from(AppTables.products)
          .select("id, name")
          .in("id", productIds);
        for (const product of (products ?? []) as RawProductRow[]) {
          const name = product.name?.trim();
          if (product.id && name) productNames.set(product.id, name);
        }
      } catch {
        // Product names stay as a safe placeholder.
      }

      // Reviewer names from the existing seller RPC (0075), then direct read.
      const customerNames = new Map<string, string>();
      try {
        const { data: customers, error: customerError } = await client.rpc(
          AppRpc.getBusinessCustomers,
          { p_business_ids: businessIds, p_limit: 500 },
        );
        if (!customerError && Array.isArray(customers)) {
          for (const customer of customers as RawCustomerRow[]) {
            const name = customer.full_name?.trim();
            if (customer.customer_id && name && name !== "Customer") {
              customerNames.set(customer.customer_id, name);
            }
          }
        }
      } catch {
        // Fall through to the direct profiles read.
      }

      const missingCustomerIds = customerIds.filter((id) => !customerNames.has(id));
      if (missingCustomerIds.length) {
        try {
          const { data: profiles } = await client
            .from(AppTables.profiles)
            .select("id, full_name")
            .in("id", missingCustomerIds);
          for (const profile of (profiles ?? []) as RawProfileRow[]) {
            const name = profile.full_name?.trim();
            if (profile.id && name) customerNames.set(profile.id, name);
          }
        } catch {
          // Reviewer name falls back to "Verified buyer".
        }
      }

      return rows.map((row) => ({
        id: row.id,
        product_id: row.product_id,
        product_name: productNames.get(row.product_id) ?? "Product",
        business_id: row.business_id,
        customer_id: row.customer_id,
        reviewer_name: customerNames.get(row.customer_id) ?? "Verified buyer",
        rating: Number(row.rating),
        feedback: row.feedback?.trim() || null,
        created_at: row.created_at,
      }));
    } catch (error) {
      throw mapError(error);
    }
  }
}
