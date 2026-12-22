import type {
  FavoriteProductEntity,
  FavoriteStoreEntity,
} from "@/features/favorites/domain/entities/favorite.entity";
import type {
  FavoriteProductInput,
  FavoriteStoreInput,
} from "@/features/favorites/domain/inputs/favorite.inputs";
import type { IFavoritesRepository } from "@/features/favorites/domain/repositories/i-favorites.repository";
import type { IFavoritesDataSource } from "@/features/favorites/data/datasources/i-favorites-data-source";
import {
  mapFavoriteProductModelToEntity,
  mapFavoriteStoreModelToEntity,
} from "@/features/favorites/data/mapper/favorite-mapper";

export class FavoritesRepositoryImpl implements IFavoritesRepository {
  constructor(private readonly dataSource: IFavoritesDataSource) {}

  async fetchStores(customerId: string): Promise<FavoriteStoreEntity[]> {
    const stores = await this.dataSource.fetchStores(customerId);
    return stores.map(mapFavoriteStoreModelToEntity);
  }

  async fetchProducts(customerId: string): Promise<FavoriteProductEntity[]> {
    const products = await this.dataSource.fetchProducts(customerId);
    return products.map(mapFavoriteProductModelToEntity);
  }

  isFavorite(customerId: string, productId: string): Promise<boolean> {
    return this.dataSource.isFavorite(customerId, productId);
  }

  addFavorite(input: FavoriteProductInput): Promise<void> {
    return this.dataSource.addFavorite(input.customerId, input.productId);
  }

  removeFavorite(input: FavoriteProductInput): Promise<void> {
    return this.dataSource.remove(input.customerId, input.productId);
  }

  isStoreFavorite(input: FavoriteStoreInput): Promise<boolean> {
    return this.dataSource.isStoreFavorite(input.customerId, input.businessId);
  }

  addFavoriteStore(input: FavoriteStoreInput): Promise<void> {
    return this.dataSource.addFavoriteStore(input.customerId, input.businessId);
  }

  removeFavoriteStore(input: FavoriteStoreInput): Promise<void> {
    return this.dataSource.removeFavoriteStore(input.customerId, input.businessId);
  }
}
