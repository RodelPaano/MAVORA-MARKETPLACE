import { RateLimitExceededError, ValidationError } from "@/core/errors/app-error";
import { AppRateLimits } from "@/core/network/rate-limiter";
import { isUuid } from "@/core/utils/is-uuid";
import type {
  BranchSalesEntity,
  BusinessReportEntity,
  CustomerSummaryEntity,
  ExpenseCategoryTotalEntity,
  InventoryRowEntity,
  InventoryValuationEntity,
  SalesDayEntity,
  SellerExpenseEntity,
  TopProductEntity,
} from "../entities/seller-insights.entity";
import type { CreateSellerExpenseInput } from "../inputs/seller-insights.inputs";
import type { ISellerInsightsRepository } from "../repositories/i-seller-insights.repository";

function assertId(value: string, label: string): void {
  if (!isUuid(value)) throw ValidationError(`Invalid ${label}.`);
}

function assertDays(days: number): void {
  if (!Number.isInteger(days) || days < 1 || days > 365) {
    throw ValidationError("Choose a valid number of days.");
  }
}

function assertBusinessIds(ids: string[]): void {
  ids.forEach((id) => assertId(id, "business"));
}

export function summarizeInventoryValuation(
  rows: InventoryRowEntity[],
): InventoryValuationEntity {
  const branches = new Map<string, InventoryValuationEntity["branches"][number]>();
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

export function summarizeExpenseCategories(
  expenses: SellerExpenseEntity[],
): ExpenseCategoryTotalEntity[] {
  const grouped = new Map<string, number>();
  for (const expense of expenses) {
    grouped.set(expense.category, (grouped.get(expense.category) ?? 0) + expense.amount);
  }
  return [...grouped.entries()]
    .map(([category, total]) => ({
      category,
      label: category
        .replace(/_/g, " ")
        .replace(/^\w/, (letter) => letter.toUpperCase()),
      total: Math.round(total * 100) / 100,
    }))
    .sort((left, right) => right.total - left.total);
}

export class FetchSellerInventoryUseCase {
  constructor(private readonly repository: ISellerInsightsRepository) {}
  execute(profileId: string): Promise<InventoryRowEntity[]> {
    assertId(profileId, "account");
    return this.repository.fetchInventoryForProfile(profileId);
  }
}

export class FetchDailySalesUseCase {
  constructor(private readonly repository: ISellerInsightsRepository) {}
  execute(businessIds: string[], days: number): Promise<SalesDayEntity[]> {
    assertBusinessIds(businessIds);
    assertDays(days);
    return this.repository.fetchDailySales(businessIds, days);
  }
}

export class FetchBranchSalesUseCase {
  constructor(private readonly repository: ISellerInsightsRepository) {}
  execute(businessIds: string[], days: number): Promise<BranchSalesEntity[]> {
    assertBusinessIds(businessIds);
    assertDays(days);
    return this.repository.fetchBranchSales(businessIds, days);
  }
}

export class FetchTopProductsUseCase {
  constructor(private readonly repository: ISellerInsightsRepository) {}
  execute(
    businessIds: string[],
    days: number,
    limit = 5,
  ): Promise<TopProductEntity[]> {
    assertBusinessIds(businessIds);
    assertDays(days);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw ValidationError("Choose a valid product limit.");
    }
    return this.repository.fetchTopProducts(businessIds, days, limit);
  }
}

export class FetchSellerCustomersUseCase {
  constructor(private readonly repository: ISellerInsightsRepository) {}
  execute(profileId: string): Promise<CustomerSummaryEntity[]> {
    assertId(profileId, "account");
    return this.repository.fetchCustomers(profileId);
  }
}

export class FetchBusinessReportUseCase {
  constructor(private readonly repository: ISellerInsightsRepository) {}
  execute(
    businessId: string,
    fromDate: string,
    toDate: string,
  ): Promise<BusinessReportEntity | null> {
    assertId(businessId, "business");
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    if (!datePattern.test(fromDate) || !datePattern.test(toDate)) {
      throw ValidationError("Choose a valid date range.");
    }
    if (fromDate > toDate) {
      throw ValidationError("The start date must be before the end date.");
    }
    return this.repository.fetchBusinessReport(businessId, fromDate, toDate);
  }
}

export class FetchSellerExpensesUseCase {
  constructor(private readonly repository: ISellerInsightsRepository) {}
  execute(businessId: string): Promise<SellerExpenseEntity[]> {
    assertId(businessId, "business");
    return this.repository.fetchExpenses(businessId);
  }
}

export class CreateSellerExpenseUseCase {
  constructor(private readonly repository: ISellerInsightsRepository) {}
  async execute(input: CreateSellerExpenseInput): Promise<void> {
    assertId(input.businessId, "business");
    assertId(input.createdBy, "account");
    if (!AppRateLimits.sensitiveActions.tryRegister(`expense:${input.createdBy}`)) {
      throw RateLimitExceededError();
    }
    if (!input.category.trim()) throw ValidationError("Choose an expense category.");
    if (!Number.isFinite(input.amount) || input.amount <= 0) {
      throw ValidationError("Enter an amount greater than zero.");
    }
    if (!input.expenseDate) throw ValidationError("Choose the expense date.");
    if (input.productId) assertId(input.productId, "product");
    await this.repository.createExpense({
      ...input,
      category: input.category.trim(),
      amount: Math.round(input.amount * 100) / 100,
      description: input.description?.trim() || null,
      productId: input.productId || null,
    });
  }
}

export class DeleteSellerExpenseUseCase {
  constructor(private readonly repository: ISellerInsightsRepository) {}
  async execute(expenseId: string): Promise<void> {
    assertId(expenseId, "expense");
    await this.repository.deleteExpense(expenseId);
  }
}
