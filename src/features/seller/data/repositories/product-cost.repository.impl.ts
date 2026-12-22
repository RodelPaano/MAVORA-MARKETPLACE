import type { IProductCostDataSource } from "@/features/seller/data/datasources/i-product-cost-data-source";
import type { ISellerManagementDataSource } from "@/features/seller/data/datasources/i-seller-management-data-source";
import {
  mapProductCostItemModelToEntity,
  mapProductProfitModelToEntity,
} from "@/features/seller/data/mapper/product-cost.mapper";
import type {
  ProductCostItemEntity,
  ProductProfitEntity,
} from "@/features/seller/domain/entities/product-cost.entity";
import type {
  IProductCostRepository,
  SaveProductCostItemData,
} from "@/features/seller/domain/repositories/i-product-cost.repository";

export class ProductCostRepositoryImpl implements IProductCostRepository {
  constructor(
    private readonly dataSource: IProductCostDataSource,
    private readonly managementDataSource: ISellerManagementDataSource,
  ) {}

  private async businessIdsFor(profileId: string): Promise<string[]> {
    const businesses = await this.managementDataSource.fetchBusinesses(profileId);
    return businesses.map((business) => business.id);
  }

  async fetchCostItems(
    profileId: string,
    productId?: string,
  ): Promise<ProductCostItemEntity[]> {
    const ids = await this.businessIdsFor(profileId);
    if (!ids.length) return [];
    return (await this.dataSource.fetchCostItems(ids, productId)).map(
      mapProductCostItemModelToEntity,
    );
  }

  async saveCostItem(input: SaveProductCostItemData): Promise<void> {
    const payload = {
      businessId: input.businessId,
      productId: input.productId,
      name: input.name,
      category: input.category,
      quantity: input.quantity,
      unit: input.unit,
      unitCost: input.unitCost,
    };
    if (input.itemId) {
      await this.dataSource.updateCostItem(input.itemId, payload);
    } else {
      await this.dataSource.createCostItem(payload);
    }
  }

  deleteCostItem(itemId: string): Promise<void> {
    return this.dataSource.deleteCostItem(itemId);
  }

  async fetchProfitRows(
    profileId: string,
    fromDate: string,
    toDate: string,
  ): Promise<ProductProfitEntity[]> {
    const ids = await this.businessIdsFor(profileId);
    if (!ids.length) return [];
    return (await this.dataSource.fetchProfitRows(ids, fromDate, toDate)).map(
      mapProductProfitModelToEntity,
    );
  }
}
