import type { IQuery } from "@/core/cqrs/query/i_query";
import type {
  FavoriteProductEntity,
  FavoriteStoreEntity,
} from "@/features/favorites/domain/entities/favorite.entity";

export class GetFavoriteStoresQuery implements IQuery<FavoriteStoreEntity[]> {
  readonly __resultType?: FavoriteStoreEntity[];
  constructor(readonly customerId: string) {}
}

export class GetFavoriteProductsQuery implements IQuery<FavoriteProductEntity[]> {
  readonly __resultType?: FavoriteProductEntity[];
  constructor(readonly customerId: string) {}
}

export class IsProductFavoriteQuery implements IQuery<boolean> {
  readonly __resultType?: boolean;
  constructor(
    readonly customerId: string,
    readonly productId: string,
  ) {}
}

export class IsStoreFavoriteQuery implements IQuery<boolean> {
  readonly __resultType?: boolean;
  constructor(
    readonly customerId: string,
    readonly businessId: string,
  ) {}
}
