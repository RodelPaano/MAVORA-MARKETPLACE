import type {
  BranchSales,
  BusinessReport,
  CustomerSummary,
  InventoryRow,
  SalesDay,
  SellerExpense,
  TopProduct,
} from "@/features/seller/data/models/seller-insights.model";

/** Seller reports, inventory, customers, and expenses contract. */
export interface ISellerInsightsDataSource {
  fetchInventory(businessIds: string[]): Promise<InventoryRow[]>;
  fetchDailySales(businessIds: string[], days: number): Promise<SalesDay[]>;
  fetchBranchSales(businessIds: string[], days: number): Promise<BranchSales[]>;
  fetchTopProducts(
    businessIds: string[],
    days: number,
    limit?: number,
  ): Promise<TopProduct[]>;
  fetchCustomers(businessIds: string[]): Promise<CustomerSummary[]>;
  fetchBusinessReport(
    businessId: string,
    fromDate: string,
    toDate: string,
  ): Promise<BusinessReport | null>;
  fetchExpenses(businessId: string): Promise<SellerExpense[]>;
  createExpense(input: {
    businessId: string;
    createdBy: string;
    category: string;
    amount: number;
    description: string | null;
    expenseDate: string;
    productId?: string | null;
  }): Promise<void>;
  deleteExpense(expenseId: string): Promise<void>;
}
