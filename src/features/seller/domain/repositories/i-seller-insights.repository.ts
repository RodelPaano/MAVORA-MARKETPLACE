import type {
  BranchSalesEntity,
  BusinessReportEntity,
  CustomerSummaryEntity,
  InventoryRowEntity,
  SalesDayEntity,
  SellerExpenseEntity,
  TopProductEntity,
} from "../entities/seller-insights.entity";
import type { CreateSellerExpenseInput } from "../inputs/seller-insights.inputs";

export interface ISellerInsightsRepository {
  fetchInventoryForProfile(profileId: string): Promise<InventoryRowEntity[]>;
  fetchDailySales(businessIds: string[], days: number): Promise<SalesDayEntity[]>;
  fetchBranchSales(businessIds: string[], days: number): Promise<BranchSalesEntity[]>;
  fetchTopProducts(
    businessIds: string[],
    days: number,
    limit?: number,
  ): Promise<TopProductEntity[]>;
  fetchCustomers(profileId: string): Promise<CustomerSummaryEntity[]>;
  fetchBusinessReport(
    businessId: string,
    fromDate: string,
    toDate: string,
  ): Promise<BusinessReportEntity | null>;
  fetchExpenses(businessId: string): Promise<SellerExpenseEntity[]>;
  createExpense(input: CreateSellerExpenseInput): Promise<void>;
  deleteExpense(expenseId: string): Promise<void>;
}
