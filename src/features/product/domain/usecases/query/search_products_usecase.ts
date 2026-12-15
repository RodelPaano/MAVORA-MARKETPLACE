import type { ProductEntity } from '../../entities/product_entity';
import type { SearchProductsInput } from '../../inputs/product_inputs';
import type { IProductRepository } from '../../repositories/i_product_repository';

export class SearchProductsUseCase {
  constructor(private readonly productRepository: IProductRepository) {}

  execute(input: SearchProductsInput = {}): Promise<ProductEntity[]> {
    return this.productRepository.searchProducts(input);
  }
}
