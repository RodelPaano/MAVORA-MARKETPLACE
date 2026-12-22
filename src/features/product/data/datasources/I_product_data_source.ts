import type { AddProductToCartInput } from '../../domain/inputs/product_inputs';
import type { SearchProductsQueryDto } from '../dto/query/product_query_dto';
import type {
  MarketplaceFeedModel,
  ProductDetailsModel,
  ProductModel,
} from '../models/product_model';

export interface ProductDataSource {
  searchProducts(request?: SearchProductsQueryDto): Promise<ProductModel[]>;
  /** Rotating, personalized feed. Returns null when the ranking RPC is missing. */
  getMarketplaceFeed(seed: string): Promise<MarketplaceFeedModel | null>;
  getProductDetails(productId: string): Promise<ProductDetailsModel | null>;
  addProductToCart(input: AddProductToCartInput): Promise<void>;
}
