import type { IProductRepository } from "../../domain/repositories/i_product_repository";
import type {
  AddProductToCartInput,
  SearchProductsInput,
} from "../../domain/inputs/product_inputs";
import type {
  MarketplaceFeedEntity,
  ProductDetailsEntity,
  ProductEntity,
} from "../../domain/entities/product_entity";
import type { ProductDataSource } from "../datasources/I_product_data_source";
import type { SearchProductsQueryDto } from "../dto/query/product_query_dto";
import {
  mapProductDetailsModelToEntity,
  mapProductModelToEntity,
} from "../mapper/product_mapper";

export class ProductRepositoryImpl implements IProductRepository {
  constructor(private readonly dataSource: ProductDataSource) {}

  async searchProducts(
    input: SearchProductsInput = {},
  ): Promise<ProductEntity[]> {
    const request: SearchProductsQueryDto = {
      query: input.query,
      categoryId: input.categoryId,
      businessId: input.businessId,
    };
    const models = await this.dataSource.searchProducts(request);
    return models.map(mapProductModelToEntity);
  }

  async getMarketplaceFeed(seed: string): Promise<MarketplaceFeedEntity | null> {
    const model = await this.dataSource.getMarketplaceFeed(seed);
    if (!model) return null;
    return {
      products: model.products.map(mapProductModelToEntity),
      popularProducts: model.popularProducts.map(mapProductModelToEntity),
    };
  }

  async getProductDetails(
    productId: string,
  ): Promise<ProductDetailsEntity | null> {
    const model = await this.dataSource.getProductDetails(productId);
    return model ? mapProductDetailsModelToEntity(model) : null;
  }

  async addProductToCart(input: AddProductToCartInput): Promise<void> {
    await this.dataSource.addProductToCart(input);
  }
}
