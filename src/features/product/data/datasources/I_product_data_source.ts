import type { AddProductToCartInput } from '../../domain/inputs/product_inputs';
import type { SearchProductsQueryDto } from '../dto/query/product_query_dto';
import type {
  ProductDetailsModel,
  ProductModel,
} from '../models/product_model';

export interface ProductDataSource {
  searchProducts(request?: SearchProductsQueryDto): Promise<ProductModel[]>;
  getProductDetails(productId: string): Promise<ProductDetailsModel | null>;
  addProductToCart(input: AddProductToCartInput): Promise<void>;
}
