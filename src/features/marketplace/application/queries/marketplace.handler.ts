import type { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import type {
  BusinessEntity,
  StorefrontEntity,
} from "@/features/marketplace/domain/entities/business_entity";
import type { CategoryEntity } from "@/features/marketplace/domain/entities/category_entity";
import type { FetchCategoriesUseCase } from "@/features/marketplace/domain/usecases/fetch-categories-usecase";
import type { GetActiveBusinessesUseCase } from "@/features/marketplace/domain/usecases/query/get_active_businesses_usecase";
import type { GetStorefrontUseCase } from "@/features/marketplace/domain/usecases/query/get_storefront_usecase";
import type {
  GetActiveBusinessesQuery,
  GetCategoriesQuery,
  GetStorefrontQuery,
} from "./marketplace.query";

export class GetActiveBusinessesHandler
  implements IQueryHandler<GetActiveBusinessesQuery, BusinessEntity[]>
{
  constructor(private readonly useCase: GetActiveBusinessesUseCase) {}
  handle(): Promise<BusinessEntity[]> {
    return this.useCase.execute();
  }
}

export class GetStorefrontHandler
  implements IQueryHandler<GetStorefrontQuery, StorefrontEntity | null>
{
  constructor(private readonly useCase: GetStorefrontUseCase) {}
  handle(query: GetStorefrontQuery): Promise<StorefrontEntity | null> {
    return this.useCase.execute(query.businessId);
  }
}

export class GetCategoriesHandler
  implements IQueryHandler<GetCategoriesQuery, CategoryEntity[]>
{
  constructor(private readonly useCase: FetchCategoriesUseCase) {}
  handle(): Promise<CategoryEntity[]> {
    return this.useCase.execute();
  }
}
