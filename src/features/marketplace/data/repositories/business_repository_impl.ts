import type { IProductRepository } from '@/features/product/domain/repositories/i_product_repository';
import type { IBusinessRepository } from '../../domain/repositories/i_business_repository';
import type {
  BusinessEntity,
  StorefrontEntity,
} from '../../domain/entities/business_entity';
import type { BusinessDataSource } from '../datasources/business_data_source';
import {
  mapBusinessModelToEntity,
  mapStorefrontModelToEntity,
} from '../mapper/business_mapper';

export class BusinessRepositoryImpl implements IBusinessRepository {
  constructor(
    private readonly dataSource: BusinessDataSource,
    private readonly productRepository: IProductRepository,
  ) {}

  async getActiveBusinesses(): Promise<BusinessEntity[]> {
    const models = await this.dataSource.getActiveBusinesses();
    return models.map(mapBusinessModelToEntity);
  }

  async getStorefront(businessId: string): Promise<StorefrontEntity | null> {
    const model = await this.dataSource.getStorefront(businessId);
    if (!model) return null;

    const products = await this.productRepository.searchProducts({ businessId });
    return {
      ...mapStorefrontModelToEntity(model),
      products,
    };
  }
}
