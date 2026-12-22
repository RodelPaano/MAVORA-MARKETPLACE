import type { ISellerInsightsDataSource } from "@/features/seller/data/datasources/i-seller-insights-data-source";
import type { ISellerManagementDataSource } from "@/features/seller/data/datasources/i-seller-management-data-source";
import {
  mapBranchSalesModelToEntity,
  mapBusinessReportModelToEntity,
  mapCustomerSummaryModelToEntity,
  mapInventoryRowModelToEntity,
  mapSalesDayModelToEntity,
  mapSellerExpenseModelToEntity,
  mapTopProductModelToEntity,
} from "@/features/seller/data/mapper/seller-insights.mapper";
import type {
  BranchSalesEntity,
  BusinessReportEntity,
  CustomerSummaryEntity,
  InventoryRowEntity,
  SalesDayEntity,
  SellerExpenseEntity,
  TopProductEntity,
} from "@/features/seller/domain/entities/seller-insights.entity";
import type { CreateSellerExpenseInput } from "@/features/seller/domain/inputs/seller-insights.inputs";
import type { ISellerInsightsRepository } from "@/features/seller/domain/repositories/i-seller-insights.repository";

export class SellerInsightsRepositoryImpl implements ISellerInsightsRepository {
  constructor(
    private readonly dataSource: ISellerInsightsDataSource,
    private readonly managementDataSource: ISellerManagementDataSource,
  ) {}

  private async businessIdsFor(profileId: string): Promise<string[]> {
    const businesses = await this.managementDataSource.fetchBusinesses(profileId);
    return businesses.map((business) => business.id);
  }

  async fetchInventoryForProfile(profileId: string): Promise<InventoryRowEntity[]> {
    const ids = await this.businessIdsFor(profileId);
    return (await this.dataSource.fetchInventory(ids)).map(mapInventoryRowModelToEntity);
  }

  async fetchDailySales(
    businessIds: string[],
    days: number,
  ): Promise<SalesDayEntity[]> {
    return (await this.dataSource.fetchDailySales(businessIds, days)).map(
      mapSalesDayModelToEntity,
    );
  }

  async fetchBranchSales(
    businessIds: string[],
    days: number,
  ): Promise<BranchSalesEntity[]> {
    return (await this.dataSource.fetchBranchSales(businessIds, days)).map(
      mapBranchSalesModelToEntity,
    );
  }

  async fetchTopProducts(
    businessIds: string[],
    days: number,
    limit?: number,
  ): Promise<TopProductEntity[]> {
    return (await this.dataSource.fetchTopProducts(businessIds, days, limit)).map(
      mapTopProductModelToEntity,
    );
  }

  async fetchCustomers(profileId: string): Promise<CustomerSummaryEntity[]> {
    const ids = await this.businessIdsFor(profileId);
    return (await this.dataSource.fetchCustomers(ids)).map(
      mapCustomerSummaryModelToEntity,
    );
  }

  async fetchBusinessReport(
    businessId: string,
    fromDate: string,
    toDate: string,
  ): Promise<BusinessReportEntity | null> {
    const model = await this.dataSource.fetchBusinessReport(
      businessId,
      fromDate,
      toDate,
    );
    return model ? mapBusinessReportModelToEntity(model) : null;
  }

  async fetchExpenses(businessId: string): Promise<SellerExpenseEntity[]> {
    return (await this.dataSource.fetchExpenses(businessId)).map(
      mapSellerExpenseModelToEntity,
    );
  }

  createExpense(input: CreateSellerExpenseInput): Promise<void> {
    return this.dataSource.createExpense(input);
  }

  deleteExpense(expenseId: string): Promise<void> {
    return this.dataSource.deleteExpense(expenseId);
  }
}
