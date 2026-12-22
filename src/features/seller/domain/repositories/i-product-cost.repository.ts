import type {
  ProductCostItemEntity,
  ProductProfitEntity,
} from "../entities/product-cost.entity";

export type SaveProductCostItemData = {
  itemId?: string | null;
  businessId: string;
  productId: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  unitCost: number;
};

export interface IProductCostRepository {
  fetchCostItems(profileId: string, productId?: string): Promise<ProductCostItemEntity[]>;
  saveCostItem(input: SaveProductCostItemData): Promise<void>;
  deleteCostItem(itemId: string): Promise<void>;
  fetchProfitRows(
    profileId: string,
    fromDate: string,
    toDate: string,
  ): Promise<ProductProfitEntity[]>;
}
