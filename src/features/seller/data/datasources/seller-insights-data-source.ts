import { AppRpc, AppTables } from "@/core/constants/app-tables";
import { RateLimitExceededError, mapError } from "@/core/errors/app-error";
import { AppRateLimits } from "@/core/network/rate-limiter";
import { guardedRpc, requireSupabase } from "@/core/services/supabase-service";
import { fetchSellerBusinesses } from "@/features/seller/data/datasources/seller-management-data-source";

import type {
  BranchSales,
  BusinessReport,
  CustomerSummary,
  ExpenseCategoryTotal,
  InventoryRow,
  InventoryValuation,
  SalesDay,
  SellerExpense,
  TopProduct,
} from "@/features/seller/data/models/seller-insights.model";
import type { ISellerInsightsDataSource } from "@/features/seller/data/datasources/i-seller-insights-data-source";

export type {
  BranchSales,
  BusinessReport,
  CustomerSummary,
  ExpenseCategoryTotal,
  InventoryRow,
  InventoryValuation,
  SalesDay,
  SellerExpense,
  TopProduct,
} from "@/features/seller/data/models/seller-insights.model";

type RawBranchProductRow = {
  id: string;
  product_id: string;
  selling_price: number | string;
  cost_price: number | string;
  stock: number;
  minimum_stock: number;
  is_available: boolean;
  products: { name: string } | { name: string }[] | null;
  branches: { branch_name: string } | { branch_name: string }[] | null;
};

type RawSalesOrderRow = {
  total: number | string;
  status: string;
  created_at: string;
};

type RawBranchSalesRow = {
  branch_id: string | null;
  total: number | string;
  status: string;
  branches: { branch_name: string } | { branch_name: string }[] | null;
};

type RawOrderIdRow = { id: string };
type RawOrderItemRow = {
  product_id: string | null;
  product_name: string;
  quantity: number;
  subtotal: number | string;
};

type RawCustomerRow = {
  customer_id: string;
  full_name: string | null;
  order_count: number;
  total_spent: number | string;
  last_order_at: string;
};

type RawReportRow = {
  total_orders: number;
  total_revenue: number | string;
  total_expenses: number | string;
  net_profit: number | string;
  completed_orders: number;
  cancelled_orders: number;
  avg_order_value: number | string;
};

type RawExpenseRow = {
  id: string;
  category: string;
  amount: number | string;
  description: string | null;
  expense_date: string;
  product_id?: string | null;
  products?: { name: string | null } | { name: string | null }[] | null;
};

/** Local calendar day key, so the chart follows the shop's own day. */
function dayKey(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function startOfWindow(days: number): Date {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  return start;
}

/** Supabase queries for seller inventory, sales, customers, and expenses. */
export class SellerInsightsDataSource implements ISellerInsightsDataSource {
  async fetchInventory(businessIds: string[]): Promise<InventoryRow[]> {
    try {
      if (!businessIds.length) return [];

      const { data: branches, error: branchError } = await requireSupabase()
        .from(AppTables.branches)
        .select("id")
        .in("business_id", businessIds);
      if (branchError) throw branchError;

      const branchIds = (branches ?? []).map((branch) => branch.id);
      if (!branchIds.length) return [];

      const { data, error } = await requireSupabase()
        .from(AppTables.branchProducts)
        .select(
          "id, product_id, selling_price, cost_price, stock, minimum_stock, is_available, products(name), branches(branch_name)",
        )
        .in("branch_id", branchIds)
        .order("stock", { ascending: true })
        .limit(300);
      if (error) throw error;

      return ((data ?? []) as unknown as RawBranchProductRow[]).map((row) => {
        const product = Array.isArray(row.products) ? row.products[0] ?? null : row.products;
        const branch = Array.isArray(row.branches) ? row.branches[0] ?? null : row.branches;
        return {
          branchProductId: row.id,
          productId: row.product_id,
          productName: product?.name ?? "Product",
          branchName: branch?.branch_name ?? "Branch",
          sellingPrice: Number(row.selling_price),
          costPrice: Number(row.cost_price),
          stock: row.stock,
          minimumStock: row.minimum_stock,
          isAvailable: row.is_available,
        };
      });
    } catch (error) {
      throw mapError(error);
    }
  }

  /**
   * Revenue per day for the last `days` days. Cancelled orders are left out.
   * Days without orders still return a zero row so the chart keeps its shape.
   */
  async fetchDailySales(businessIds: string[], days: number): Promise<SalesDay[]> {
    try {
      if (!businessIds.length) return [];
      const start = startOfWindow(days);

      const { data, error } = await requireSupabase()
        .from(AppTables.orders)
        .select("total, status, created_at")
        .in("business_id", businessIds)
        .gte("created_at", start.toISOString())
        .limit(2000);
      if (error) throw error;

      const buckets = new Map<string, SalesDay>();
      for (let index = 0; index < days; index += 1) {
        const day = new Date(start);
        day.setDate(start.getDate() + index);
        const key = dayKey(day);
        buckets.set(key, { date: key, revenue: 0, orders: 0 });
      }

      for (const row of (data ?? []) as RawSalesOrderRow[]) {
        if (row.status === "cancelled") continue;
        const bucket = buckets.get(dayKey(row.created_at));
        if (!bucket) continue;
        bucket.revenue += Number(row.total);
        bucket.orders += 1;
      }

      return [...buckets.values()];
    } catch (error) {
      throw mapError(error);
    }
  }

  /** Revenue per branch for the last `days` days, largest first. */
  async fetchBranchSales(businessIds: string[], days: number): Promise<BranchSales[]> {
    try {
      if (!businessIds.length) return [];
      const start = startOfWindow(days);

      const { data, error } = await requireSupabase()
        .from(AppTables.orders)
        .select("branch_id, total, status, branches(branch_name)")
        .in("business_id", businessIds)
        .gte("created_at", start.toISOString())
        .limit(2000);
      if (error) throw error;

      const grouped = new Map<string, BranchSales>();
      for (const row of (data ?? []) as unknown as RawBranchSalesRow[]) {
        if (row.status === "cancelled" || !row.branch_id) continue;
        const branch = Array.isArray(row.branches) ? row.branches[0] ?? null : row.branches;
        const existing = grouped.get(row.branch_id);
        if (existing) {
          existing.revenue += Number(row.total);
          existing.orders += 1;
        } else {
          grouped.set(row.branch_id, {
            branchId: row.branch_id,
            branchName: branch?.branch_name ?? "Branch",
            revenue: Number(row.total),
            orders: 1,
          });
        }
      }

      return [...grouped.values()].sort((left, right) => right.revenue - left.revenue);
    } catch (error) {
      throw mapError(error);
    }
  }

  /** Best selling products by revenue for the last `days` days. */
  async fetchTopProducts(
    businessIds: string[],
    days: number,
    limit = 5,
  ): Promise<TopProduct[]> {
    try {
      if (!businessIds.length) return [];
      const start = startOfWindow(days);
      const client = requireSupabase();

      const { data: orders, error: orderError } = await client
        .from(AppTables.orders)
        .select("id")
        .in("business_id", businessIds)
        .gte("created_at", start.toISOString())
        .limit(1000);
      if (orderError) throw orderError;

      const orderIds = ((orders ?? []) as RawOrderIdRow[]).map((order) => order.id);
      if (!orderIds.length) return [];

      const { data, error } = await client
        .from(AppTables.orderItems)
        .select("product_id, product_name, quantity, subtotal")
        .in("order_id", orderIds)
        .limit(2000);
      if (error) throw error;

      const grouped = new Map<string, TopProduct>();
      for (const row of (data ?? []) as RawOrderItemRow[]) {
        const key = row.product_id ?? row.product_name;
        const existing = grouped.get(key);
        if (existing) {
          existing.units += row.quantity;
          existing.revenue += Number(row.subtotal);
        } else {
          grouped.set(key, {
            productId: row.product_id,
            name: row.product_name,
            units: row.quantity,
            revenue: Number(row.subtotal),
          });
        }
      }

      return [...grouped.values()]
        .sort((left, right) => right.revenue - left.revenue)
        .slice(0, limit);
    } catch (error) {
      throw mapError(error);
    }
  }

  /**
   * Customers of the seller's businesses. The server reads the names, because a
   * seller may not read other profile rows directly.
   */
  async fetchCustomers(businessIds: string[]): Promise<CustomerSummary[]> {
    try {
      if (!businessIds.length) return [];

      const { data, error } = await guardedRpc(AppRpc.getBusinessCustomers, {
        p_business_ids: businessIds,
        p_limit: 200,
      });
      if (error) throw error;

      return ((data ?? []) as RawCustomerRow[]).map((row) => ({
        customerId: row.customer_id,
        fullName: row.full_name?.trim() || "Customer",
        orderCount: Number(row.order_count),
        totalSpent: Number(row.total_spent),
        lastOrderAt: row.last_order_at,
      }));
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchBusinessReport(
    businessId: string,
    fromDate: string,
    toDate: string,
  ): Promise<BusinessReport | null> {
    try {
      // Read the orders and expenses directly so the report stays correct even
      // when the get_business_report RPC is missing or out of date.
      const client = requireSupabase();
      const [ordersResult, expensesResult] = await Promise.all([
        client
          .from(AppTables.orders)
          .select("total, status, created_at")
          .eq("business_id", businessId)
          .gte("created_at", `${fromDate}T00:00:00`)
          .lte("created_at", `${toDate}T23:59:59.999`)
          .limit(5000),
        client
          .from(AppTables.expenses)
          .select("amount, expense_date")
          .eq("business_id", businessId)
          .gte("expense_date", fromDate)
          .lte("expense_date", toDate)
          .limit(2000),
      ]);

      if (!ordersResult.error && !expensesResult.error) {
        const orders = (ordersResult.data ?? []) as RawSalesOrderRow[];
        const expenses = (expensesResult.data ?? []) as Pick<RawExpenseRow, "amount" | "expense_date">[];
        const totalOrders = orders.length;
        const totalRevenue = orders.reduce((sum, row) => sum + Number(row.total ?? 0), 0);
        const totalExpenses = expenses.reduce((sum, row) => sum + Number(row.amount ?? 0), 0);
        const completedOrders = orders.filter((row) =>
          ["delivered", "picked_up", "completed"].includes(row.status),
        ).length;
        const cancelledOrders = orders.filter((row) => row.status === "cancelled").length;
        return {
          totalOrders,
          totalRevenue,
          totalExpenses,
          netProfit: totalRevenue - totalExpenses,
          completedOrders,
          cancelledOrders,
          averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
        };
      }

      const { data, error } = await guardedRpc(AppRpc.getBusinessReport, {
        p_business_id: businessId,
        p_from_date: fromDate,
        p_to_date: toDate,
      });
      if (error) throw error;

      const row = ((data ?? []) as RawReportRow[])[0];
      if (!row) return null;

      return {
        totalOrders: Number(row.total_orders),
        totalRevenue: Number(row.total_revenue),
        totalExpenses: Number(row.total_expenses),
        netProfit: Number(row.net_profit),
        completedOrders: Number(row.completed_orders),
        cancelledOrders: Number(row.cancelled_orders),
        averageOrderValue: Number(row.avg_order_value),
      };
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchExpenses(businessId: string): Promise<SellerExpense[]> {
    const mapRows = (rows: RawExpenseRow[]) =>
      rows.map((row) => {
        const product = Array.isArray(row.products) ? row.products[0] ?? null : row.products;
        return {
          id: row.id,
          category: row.category,
          amount: Number(row.amount),
          description: row.description,
          expenseDate: row.expense_date,
          productId: row.product_id ?? null,
          productName: product?.name?.trim() || null,
        };
      });
    try {
      // With migration 0085: also read the linked product.
      try {
        const { data, error } = await requireSupabase()
          .from(AppTables.expenses)
          .select("id, category, amount, description, expense_date, product_id, products(name)")
          .eq("business_id", businessId)
          .order("expense_date", { ascending: false })
          .limit(100);
        if (!error) return mapRows((data ?? []) as unknown as RawExpenseRow[]);
      } catch {
        // Fall through to the pre-0085 select.
      }
      const { data, error } = await requireSupabase()
        .from(AppTables.expenses)
        .select("id, category, amount, description, expense_date")
        .eq("business_id", businessId)
        .order("expense_date", { ascending: false })
        .limit(100);
      if (error) throw error;
      return mapRows((data ?? []) as unknown as RawExpenseRow[]);
    } catch (error) {
      throw mapError(error);
    }
  }

  async createExpense(input: {
    businessId: string;
    createdBy: string;
    category: string;
    amount: number;
    description: string | null;
    expenseDate: string;
    productId?: string | null;
  }): Promise<void> {
    try {
      const client = requireSupabase();
      const base = {
        business_id: input.businessId,
        created_by: input.createdBy,
        category: input.category,
        amount: Math.round(input.amount * 100) / 100,
        description: input.description?.trim() || null,
        expense_date: input.expenseDate,
      };
      if (input.productId) {
        const { error } = await client
          .from(AppTables.expenses)
          .insert({ ...base, product_id: input.productId });
        if (!error) return;
        // Before migration 0085 the product_id column is missing: save anyway.
        if (!String(error.message ?? "").includes("product_id")) throw error;
      }
      const { error } = await client.from(AppTables.expenses).insert(base);
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async deleteExpense(expenseId: string): Promise<void> {
    try {
      const { error } = await requireSupabase()
        .from(AppTables.expenses)
        .delete()
        .eq("id", expenseId);
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }
}

const dataSource = new SellerInsightsDataSource();

/** Stock rows for every branch product of the seller's businesses. */
export async function fetchSellerInventory(profileId: string): Promise<InventoryRow[]> {
  const businesses = await fetchSellerBusinesses(profileId);
  return dataSource.fetchInventory(businesses.map((business) => business.id));
}

/**
 * Revenue per day for the last `days` days. Cancelled orders are left out.
 * Days without orders still return a zero row so the chart keeps its shape.
 */
export async function fetchDailySales(
  businessIds: string[],
  days: number,
): Promise<SalesDay[]> {
  return dataSource.fetchDailySales(businessIds, days);
}

/** Revenue per branch for the last `days` days, largest first. */
export async function fetchBranchSales(
  businessIds: string[],
  days: number,
): Promise<BranchSales[]> {
  return dataSource.fetchBranchSales(businessIds, days);
}

/**
 * Total cost of every product in stock, calculated from cost price x stock.
 * Also returns the retail value and the profit the stock can make.
 */
export function summarizeInventoryValuation(
  rows: InventoryRow[],
): InventoryValuation {
  const branches = new Map<string, InventoryValuation["branches"][number]>();
  let totalUnits = 0;
  let totalCost = 0;
  let totalRetail = 0;

  for (const row of rows) {
    const units = Math.max(0, row.stock);
    const cost = units * (Number.isFinite(row.costPrice) ? row.costPrice : 0);
    const retail = units * (Number.isFinite(row.sellingPrice) ? row.sellingPrice : 0);

    totalUnits += units;
    totalCost += cost;
    totalRetail += retail;

    const existing = branches.get(row.branchName);
    if (existing) {
      existing.units += units;
      existing.cost += cost;
      existing.retail += retail;
    } else {
      branches.set(row.branchName, {
        branchName: row.branchName,
        units,
        cost,
        retail,
      });
    }
  }

  return {
    totalUnits,
    totalCost,
    totalRetail,
    potentialProfit: totalRetail - totalCost,
    branches: [...branches.values()].sort((left, right) => right.cost - left.cost),
  };
}

/** Best selling products by revenue for the last `days` days. */
export async function fetchTopProducts(
  businessIds: string[],
  days: number,
  limit = 5,
): Promise<TopProduct[]> {
  return dataSource.fetchTopProducts(businessIds, days, limit);
}

/** Totals per expense category, largest first. Built from the expense list. */
export function summarizeExpenseCategories(
  expenses: SellerExpense[],
): ExpenseCategoryTotal[] {
  const grouped = new Map<string, number>();
  for (const expense of expenses) {
    grouped.set(expense.category, (grouped.get(expense.category) ?? 0) + expense.amount);
  }

  return [...grouped.entries()]
    .map(([category, total]) => ({
      category,
      label: category.replace(/_/g, " ").replace(/^\w/, (letter) => letter.toUpperCase()),
      total: Math.round(total * 100) / 100,
    }))
    .sort((left, right) => right.total - left.total);
}

/**
 * Customers of the seller's businesses. The server reads the names, because a
 * seller may not read other profile rows directly.
 */
export async function fetchSellerCustomers(profileId: string): Promise<CustomerSummary[]> {
  const businesses = await fetchSellerBusinesses(profileId);
  return dataSource.fetchCustomers(businesses.map((business) => business.id));
}

export async function fetchBusinessReport(
  businessId: string,
  fromDate: string,
  toDate: string,
): Promise<BusinessReport | null> {
  return dataSource.fetchBusinessReport(businessId, fromDate, toDate);
}

export async function fetchSellerExpenses(businessId: string): Promise<SellerExpense[]> {
  return dataSource.fetchExpenses(businessId);
}

export async function createSellerExpense(input: {
  businessId: string;
  createdBy: string;
  category: string;
  amount: number;
  description: string | null;
  expenseDate: string;
  productId?: string | null;
}): Promise<void> {
  if (!AppRateLimits.sensitiveActions.tryRegister(`expense:${input.createdBy}`)) {
    throw RateLimitExceededError();
  }
  if (!input.category.trim()) throw new Error("Choose an expense category.");
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    throw new Error("Enter an amount greater than zero.");
  }
  if (!input.expenseDate) throw new Error("Choose the expense date.");
  await dataSource.createExpense(input);
}

export async function deleteSellerExpense(expenseId: string): Promise<void> {
  await dataSource.deleteExpense(expenseId);
}

