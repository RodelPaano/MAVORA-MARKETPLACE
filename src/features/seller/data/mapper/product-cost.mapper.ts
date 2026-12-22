import type {
  ProductCostItemEntity,
  ProductProfitEntity,
} from "@/features/seller/domain/entities/product-cost.entity";
import type { ProductCostItemModel, ProductProfitModel } from "../models/product-cost.model";

export function mapProductCostItemModelToEntity(
  model: ProductCostItemModel,
): ProductCostItemEntity {
  const quantity = Number(model.quantity);
  const unitCost = Number(model.unit_cost);
  return {
    id: model.id,
    businessId: model.business_id,
    productId: model.product_id,
    name: model.name,
    category: model.category,
    quantity,
    unit: model.unit,
    unitCost,
    lineTotal: Math.round(quantity * unitCost * 100) / 100,
  };
}

export function mapProductProfitModelToEntity(
  model: ProductProfitModel,
): ProductProfitEntity {
  return { ...model };
}
