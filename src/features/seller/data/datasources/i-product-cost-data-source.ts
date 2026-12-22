import type {
  ProductCostItem,
  ProductProfit,
} from "@/features/seller/data/models/product-cost.model";

export type CreateProductCostItemData = {
  businessId: string;
  productId: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  unitCost: number;
};

export interface IProductCostDataSource {
  fetchCostItems(businessIds: string[], productId?: string): Promise<ProductCostItem[]>;
  createCostItem(input: CreateProductCostItemData): Promise<void>;
  updateCostItem(itemId: string, input: CreateProductCostItemData): Promise<void>;
  deleteCostItem(itemId: string): Promise<void>;
  fetchProfitRows(
    businessIds: string[],
    fromDate: string,
    toDate: string,
  ): Promise<ProductProfit[]>;
}
