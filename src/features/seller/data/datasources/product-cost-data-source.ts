import { AppTables } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { requireSupabase } from "@/core/services/supabase-service";
import type {
  CreateProductCostItemData,
  IProductCostDataSource,
} from "@/features/seller/data/datasources/i-product-cost-data-source";
import type {
  ProductCostItem,
  ProductProfit,
} from "@/features/seller/data/models/product-cost.model";

type RawCostItemRow = {
  id: string;
  business_id: string;
  product_id: string;
  name: string;
  category: string;
  quantity: number | string;
  unit: string;
  unit_cost: number | string;
};

type RawOrderItemRow = {
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_cost: number | string | null;
  subtotal: number | string;
};

type RawOrderRow = {
  id: string;
  order_items: RawOrderItemRow[] | null;
};

type RawProductRow = {
  id: string;
  business_id: string;
  name: string | null;
};

type RawExpenseLinkRow = {
  product_id: string;
  amount: number | string;
};

const round2 = (value: number) => Math.round(value * 100) / 100;

export class ProductCostDataSource implements IProductCostDataSource {
  async fetchCostItems(
    businessIds: string[],
    productId?: string,
  ): Promise<ProductCostItem[]> {
    try {
      if (!businessIds.length) return [];
      let query = requireSupabase()
        .from(AppTables.productCostItems)
        .select("id, business_id, product_id, name, category, quantity, unit, unit_cost")
        .in("business_id", businessIds)
        .order("created_at", { ascending: true })
        .limit(300);
      if (productId) query = query.eq("product_id", productId);
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as RawCostItemRow[];
    } catch (error) {
      throw mapError(error);
    }
  }

  async createCostItem(input: CreateProductCostItemData): Promise<void> {
    try {
      const { error } = await requireSupabase()
        .from(AppTables.productCostItems)
        .insert({
          business_id: input.businessId,
          product_id: input.productId,
          name: input.name,
          category: input.category,
          quantity: input.quantity,
          unit: input.unit,
          unit_cost: input.unitCost,
        });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async updateCostItem(
    itemId: string,
    input: CreateProductCostItemData,
  ): Promise<void> {
    try {
      const { error } = await requireSupabase()
        .from(AppTables.productCostItems)
        .update({
          product_id: input.productId,
          name: input.name,
          category: input.category,
          quantity: input.quantity,
          unit: input.unit,
          unit_cost: input.unitCost,
        })
        .eq("id", itemId);
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async deleteCostItem(itemId: string): Promise<void> {
    try {
      const { error } = await requireSupabase()
        .from(AppTables.productCostItems)
        .delete()
        .eq("id", itemId);
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  /**
   * Build the per-product profit report:
   *   revenue          = sum of order item subtotals (cancelled orders excluded)
   *   cogs             = sum of quantity x unit_cost saved on each order item
   *   gross profit     = revenue - cogs
   *   product expenses = expenses linked to the product inside the date range
   *   net profit       = gross profit - product expenses
   * Business-wide overhead (expenses with no product) is not forced on a product.
   */
  async fetchProfitRows(
    businessIds: string[],
    fromDate: string,
    toDate: string,
  ): Promise<ProductProfit[]> {
    try {
      if (!businessIds.length) return [];
      const client = requireSupabase();
      const fromTs = `${fromDate}T00:00:00`;
      const toTs = `${toDate}T23:59:59`;

      const [productsRes, ordersRes] = await Promise.all([
        client
          .from(AppTables.products)
          .select("id, business_id, name")
          .in("business_id", businessIds)
          .limit(1000),
        client
          .from(AppTables.orders)
          .select(
            "id, order_items(product_id, product_name, quantity, unit_cost, subtotal)",
          )
          .in("business_id", businessIds)
          .neq("status", "cancelled")
          .gte("created_at", fromTs)
          .lte("created_at", toTs)
          .limit(2000),
      ]);
      if (productsRes.error) throw productsRes.error;
      if (ordersRes.error) throw ordersRes.error;

      // Expenses linked to a product. This fails only before migration 0085,
      // so the report still loads with zero product expenses.
      let expenseRows: RawExpenseLinkRow[] = [];
      try {
        const { data: expenseData, error: expenseError } = await client
          .from(AppTables.expenses)
          .select("product_id, amount")
          .in("business_id", businessIds)
          .not("product_id", "is", null)
          .gte("expense_date", fromDate)
          .lte("expense_date", toDate);
        if (!expenseError && Array.isArray(expenseData)) {
          expenseRows = expenseData as RawExpenseLinkRow[];
        }
      } catch {
        expenseRows = [];
      }

      const buckets = new Map<
        string,
        {
          businessId: string;
          productName: string;
          unitsSold: number;
          revenue: number;
          cogs: number;
          productExpenses: number;
        }
      >();

      const ensureBucket = (productId: string, name: string, businessId = "") => {
        let bucket = buckets.get(productId);
        if (!bucket) {
          bucket = {
            businessId,
            productName: name || "Product",
            unitsSold: 0,
            revenue: 0,
            cogs: 0,
            productExpenses: 0,
          };
          buckets.set(productId, bucket);
        }
        if (!bucket.businessId && businessId) bucket.businessId = businessId;
        if ((!bucket.productName || bucket.productName === "Product") && name) {
          bucket.productName = name;
        }
        return bucket;
      };

      for (const product of (productsRes.data ?? []) as RawProductRow[]) {
        ensureBucket(product.id, product.name?.trim() || "Product", product.business_id);
      }

      for (const order of (ordersRes.data ?? []) as RawOrderRow[]) {
        for (const item of order.order_items ?? []) {
          if (!item.product_id) continue;
          const bucket = ensureBucket(item.product_id, item.product_name);
          const quantity = Number(item.quantity) || 0;
          const unitCost = Number(item.unit_cost ?? 0);
          bucket.unitsSold += quantity;
          bucket.revenue += Number(item.subtotal ?? 0);
          bucket.cogs += quantity * (Number.isFinite(unitCost) ? unitCost : 0);
        }
      }

      for (const expense of expenseRows) {
        const bucket = ensureBucket(expense.product_id, "Product");
        bucket.productExpenses += Number(expense.amount ?? 0);
      }

      return [...buckets.entries()]
        .map(([productId, bucket]) => {
          const revenue = round2(bucket.revenue);
          const cogs = round2(bucket.cogs);
          const productExpenses = round2(bucket.productExpenses);
          const grossProfit = round2(revenue - cogs);
          const netProfit = round2(grossProfit - productExpenses);
          return {
            productId,
            businessId: bucket.businessId,
            productName: bucket.productName,
            unitsSold: bucket.unitsSold,
            revenue,
            cogs,
            grossProfit,
            productExpenses,
            netProfit,
            marginPercent: revenue > 0 ? round2((netProfit / revenue) * 100) : 0,
          };
        })
        .sort((left, right) => right.netProfit - left.netProfit);
    } catch (error) {
      throw mapError(error);
    }
  }
}
