import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type {
  ProductCostItemEntity,
  ProductProfitEntity,
  ProductProfitSummaryEntity,
} from "../entities/product-cost.entity";
import type { SaveProductCostItemInput } from "../inputs/product-cost.inputs";
import type { IProductCostRepository } from "../repositories/i-product-cost.repository";

export const PRODUCT_COST_CATEGORIES = [
  "ingredient",
  "packaging",
  "supply",
  "labor",
  "other",
] as const;

function assertId(value: string, label: string): void {
  if (!isUuid(value)) throw ValidationError(`Invalid ${label}.`);
}

function assertDate(value: string, label: string): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw ValidationError(`Choose a valid ${label}.`);
  }
}

export class FetchProductCostItemsUseCase {
  constructor(private readonly repository: IProductCostRepository) {}
  execute(profileId: string, productId?: string): Promise<ProductCostItemEntity[]> {
    assertId(profileId, "account");
    if (productId) assertId(productId, "product");
    return this.repository.fetchCostItems(profileId, productId);
  }
}

export class SaveProductCostItemUseCase {
  constructor(private readonly repository: IProductCostRepository) {}
  async execute(input: SaveProductCostItemInput): Promise<void> {
    assertId(input.businessId, "business");
    assertId(input.productId, "product");
    if (input.itemId) assertId(input.itemId, "cost item");

    const name = input.name.trim();
    if (name.length < 1) throw ValidationError("Enter the cost item name.");
    if (name.length > 100) throw ValidationError("Keep the name under 100 characters.");

    const category = input.category.trim().toLowerCase();
    if (!PRODUCT_COST_CATEGORIES.includes(category as (typeof PRODUCT_COST_CATEGORIES)[number])) {
      throw ValidationError("Choose a valid cost category.");
    }

    const unit = input.unit.trim();
    if (unit.length < 1) throw ValidationError("Enter the unit (for example g, pc, bottle).");
    if (unit.length > 30) throw ValidationError("Keep the unit under 30 characters.");

    const quantity = Number(input.quantity);
    if (!Number.isFinite(quantity) || quantity <= 0) {
      throw ValidationError("Quantity must be more than zero.");
    }
    const unitCost = Number(input.unitCost);
    if (!Number.isFinite(unitCost) || unitCost < 0) {
      throw ValidationError("Enter a valid cost per unit.");
    }

    await this.repository.saveCostItem({
      itemId: input.itemId ?? null,
      businessId: input.businessId,
      productId: input.productId,
      name,
      category,
      quantity: Math.round(quantity * 10000) / 10000,
      unit,
      unitCost: Math.round(unitCost * 10000) / 10000,
    });
  }
}

export class DeleteProductCostItemUseCase {
  constructor(private readonly repository: IProductCostRepository) {}
  async execute(itemId: string): Promise<void> {
    assertId(itemId, "cost item");
    await this.repository.deleteCostItem(itemId);
  }
}

export class FetchProductProfitUseCase {
  constructor(private readonly repository: IProductCostRepository) {}
  execute(
    profileId: string,
    fromDate: string,
    toDate: string,
  ): Promise<ProductProfitEntity[]> {
    assertId(profileId, "account");
    assertDate(fromDate, "start date");
    assertDate(toDate, "end date");
    if (fromDate > toDate) {
      throw ValidationError("The start date must be before the end date.");
    }
    return this.repository.fetchProfitRows(profileId, fromDate, toDate);
  }
}

/** Totals across all products for the selected date range. */
export function summarizeProductProfit(
  rows: ProductProfitEntity[],
): ProductProfitSummaryEntity {
  const total = rows.reduce(
    (sum, row) => ({
      unitsSold: sum.unitsSold + row.unitsSold,
      revenue: sum.revenue + row.revenue,
      cogs: sum.cogs + row.cogs,
      grossProfit: sum.grossProfit + row.grossProfit,
      productExpenses: sum.productExpenses + row.productExpenses,
      netProfit: sum.netProfit + row.netProfit,
    }),
    { unitsSold: 0, revenue: 0, cogs: 0, grossProfit: 0, productExpenses: 0, netProfit: 0 },
  );
  const round2 = (value: number) => Math.round(value * 100) / 100;
  return {
    unitsSold: total.unitsSold,
    revenue: round2(total.revenue),
    cogs: round2(total.cogs),
    grossProfit: round2(total.grossProfit),
    productExpenses: round2(total.productExpenses),
    netProfit: round2(total.netProfit),
    marginPercent:
      total.revenue > 0 ? round2((total.netProfit / total.revenue) * 100) : 0,
  };
}
