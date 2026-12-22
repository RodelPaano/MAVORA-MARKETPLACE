import { mapError } from '@/core/errors/app-error';
import { productUseCases } from '@/core/di/product_usecases';
import type {
  MarketplaceFeedEntity,
  ProductDetailsEntity,
  ProductEntity,
} from '../../domain/entities/product_entity';
import type {
  AddProductToCartInput,
  SearchProductsInput,
} from '../../domain/inputs/product_inputs';
import type { AddProductToCartResult } from '../../domain/usecases/command/add_product_to_cart_usecase';

export type ProductControllerResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export class ProductController {
  static async searchProducts(
    input: SearchProductsInput = {},
  ): Promise<ProductControllerResult<ProductEntity[]>> {
    try {
      return {
        success: true,
        data: await productUseCases.searchProducts.execute(input),
      };
    } catch (error) {
      return { success: false, error: mapError(error).message };
    }
  }

  /** Rotating marketplace feed. `seed` should be new on every refresh. */
  static async getMarketplaceFeed(
    seed: string,
  ): Promise<ProductControllerResult<MarketplaceFeedEntity | null>> {
    try {
      return {
        success: true,
        data: await productUseCases.getMarketplaceFeed.execute(seed),
      };
    } catch (error) {
      return { success: false, error: mapError(error).message };
    }
  }

  static async getProductDetails(
    productId: string,
  ): Promise<ProductControllerResult<ProductDetailsEntity | null>> {
    try {
      return {
        success: true,
        data: await productUseCases.getProductDetails.execute(productId),
      };
    } catch (error) {
      return { success: false, error: mapError(error).message };
    }
  }

  static async addToCart(
    input: AddProductToCartInput,
    product?: ProductDetailsEntity | null,
  ): Promise<ProductControllerResult<AddProductToCartResult>> {
    try {
      return {
        success: true,
        data: await productUseCases.addToCart.execute(input, product),
      };
    } catch (error) {
      return { success: false, error: mapError(error).message };
    }
  }
}
