import type { MarketplaceFeedEntity } from '../../entities/product_entity';
import type { IProductRepository } from '../../repositories/i_product_repository';

export class GetMarketplaceFeedUseCase {
  constructor(private readonly productRepository: IProductRepository) {}

  execute(seed: string): Promise<MarketplaceFeedEntity | null> {
    return this.productRepository.getMarketplaceFeed(seed);
  }
}
