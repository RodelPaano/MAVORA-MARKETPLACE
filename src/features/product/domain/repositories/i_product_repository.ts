import type {
  MarketplaceFeedEntity,
  ProductEntity,
  ProductDetailsEntity,
} from '../entities/product_entity';
import type {
  AddProductToCartInput,
  SearchProductsInput,
} from '../inputs/product_inputs';

export interface IProductRepository {
  searchProducts(input?: SearchProductsInput): Promise<ProductEntity[]>;
  getMarketplaceFeed(seed: string): Promise<MarketplaceFeedEntity | null>;
  getProductDetails(productId: string): Promise<ProductDetailsEntity | null>;
  addProductToCart(input: AddProductToCartInput): Promise<void>;
}
