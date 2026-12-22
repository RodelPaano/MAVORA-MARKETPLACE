import type { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import type {
  FavoriteProductEntity,
  FavoriteStoreEntity,
} from "@/features/favorites/domain/entities/favorite.entity";
import type {
  FetchFavoriteProductsUseCase,
  FetchFavoriteStoresUseCase,
  IsProductFavoriteUseCase,
  IsStoreFavoriteUseCase,
} from "@/features/favorites/domain/usecases/favorite-usecases";
import type {
  GetFavoriteProductsQuery,
  GetFavoriteStoresQuery,
  IsProductFavoriteQuery,
  IsStoreFavoriteQuery,
} from "./favorite-query";

export class GetFavoriteStoresHandler
  implements IQueryHandler<GetFavoriteStoresQuery, FavoriteStoreEntity[]>
{
  constructor(private readonly useCase: FetchFavoriteStoresUseCase) {}
  handle(query: GetFavoriteStoresQuery): Promise<FavoriteStoreEntity[]> {
    return this.useCase.execute(query.customerId);
  }
}

export class GetFavoriteProductsHandler
  implements IQueryHandler<GetFavoriteProductsQuery, FavoriteProductEntity[]>
{
  constructor(private readonly useCase: FetchFavoriteProductsUseCase) {}
  handle(query: GetFavoriteProductsQuery): Promise<FavoriteProductEntity[]> {
    return this.useCase.execute(query.customerId);
  }
}

export class IsProductFavoriteHandler
  implements IQueryHandler<IsProductFavoriteQuery, boolean>
{
  constructor(private readonly useCase: IsProductFavoriteUseCase) {}
  handle(query: IsProductFavoriteQuery): Promise<boolean> {
    return this.useCase.execute(query.customerId, query.productId);
  }
}

export class IsStoreFavoriteHandler
  implements IQueryHandler<IsStoreFavoriteQuery, boolean>
{
  constructor(private readonly useCase: IsStoreFavoriteUseCase) {}
  handle(query: IsStoreFavoriteQuery): Promise<boolean> {
    return this.useCase.execute(query.customerId, query.businessId);
  }
}
