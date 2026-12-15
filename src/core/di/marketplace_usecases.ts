import { SupabaseBusinessDataSource } from '@/features/marketplace/data/datasources/supabase_business_data_source';
import { BusinessRepositoryImpl } from '@/features/marketplace/data/repositories/business_repository_impl';
import { GetActiveBusinessesUseCase } from '@/features/marketplace/domain/usecases/query/get_active_businesses_usecase';
import { GetStorefrontUseCase } from '@/features/marketplace/domain/usecases/query/get_storefront_usecase';
import { productRepository } from './product_usecases';

const businessRepository = new BusinessRepositoryImpl(
  new SupabaseBusinessDataSource(),
  productRepository,
);

export const marketplaceUseCases = {
  getActiveBusinesses: new GetActiveBusinessesUseCase(businessRepository),
  getStorefront: new GetStorefrontUseCase(businessRepository),
};
