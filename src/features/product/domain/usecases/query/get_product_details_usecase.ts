import type { ProductDetailsEntity } from '../../entities/product_entity';
import type { IProductRepository } from '../../repositories/i_product_repository';

export class GetProductDetailsUseCase {
  constructor(private readonly productRepository: IProductRepository) {}

  execute(productId: string): Promise<ProductDetailsEntity | null> {
    return this.productRepository.getProductDetails(productId);
  }
}
