import { queryBus } from "./service_locator";
import { SupabaseBusinessDataSource } from "@/features/marketplace/data/datasources/supabase_business_data_source";
import { SupabaseCategoryDataSource } from "@/features/marketplace/data/datasources/supabase-category-data-source";
import { BusinessRepositoryImpl } from "@/features/marketplace/data/repositories/business_repository_impl";
import { CategoryRepositoryImpl } from "@/features/marketplace/data/repositories/category-repository-impl";
import { FetchCategoriesUseCase } from "@/features/marketplace/domain/usecases/fetch-categories-usecase";
import { GetActiveBusinessesUseCase } from "@/features/marketplace/domain/usecases/query/get_active_businesses_usecase";
import { GetStorefrontUseCase } from "@/features/marketplace/domain/usecases/query/get_storefront_usecase";
import {
  GetActiveBusinessesQuery,
  GetCategoriesQuery,
  GetStorefrontQuery,
} from "@/features/marketplace/application/queries/marketplace.query";
import {
  GetActiveBusinessesHandler,
  GetCategoriesHandler,
  GetStorefrontHandler,
} from "@/features/marketplace/application/queries/marketplace.handler";
import { productRepository } from "./product_usecases";

export function setupMarketplaceApplication(): void {
  if (queryBus.has(GetActiveBusinessesQuery)) return;
  const businessRepository = new BusinessRepositoryImpl(
    new SupabaseBusinessDataSource(),
    productRepository,
  );
  const categoryRepository = new CategoryRepositoryImpl(
    new SupabaseCategoryDataSource(),
  );
  queryBus.register(
    GetActiveBusinessesQuery,
    new GetActiveBusinessesHandler(new GetActiveBusinessesUseCase(businessRepository)),
  );
  queryBus.register(
    GetStorefrontQuery,
    new GetStorefrontHandler(new GetStorefrontUseCase(businessRepository)),
  );
  queryBus.register(
    GetCategoriesQuery,
    new GetCategoriesHandler(new FetchCategoriesUseCase(categoryRepository)),
  );
}
