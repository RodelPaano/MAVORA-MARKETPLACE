import { FavoritesDataSource } from "@/features/favorites/data/datasources/favorites-data-source";
import { FavoritesRepositoryImpl } from "@/features/favorites/data/repositories/favorites.repository.impl";
import type {
  FavoriteProductEntity,
  FavoriteStoreEntity,
} from "@/features/favorites/domain/entities/favorite.entity";
import {
  AddFavoriteStoreUseCase,
  AddFavoriteUseCase,
  FetchFavoriteProductsUseCase,
  FetchFavoriteStoresUseCase,
  IsProductFavoriteUseCase,
  IsStoreFavoriteUseCase,
  RemoveFavoriteStoreUseCase,
  RemoveFavoriteUseCase,
} from "@/features/favorites/domain/usecases/favorite-usecases";

export type FavoriteStoreItem = FavoriteStoreEntity;
export type FavoriteProductItem = FavoriteProductEntity;

const repository = new FavoritesRepositoryImpl(new FavoritesDataSource());
const fetchStores = new FetchFavoriteStoresUseCase(repository);
const fetchProducts = new FetchFavoriteProductsUseCase(repository);
const isProductFavoriteUC = new IsProductFavoriteUseCase(repository);
const addFavoriteUC = new AddFavoriteUseCase(repository);
const removeFavoriteUC = new RemoveFavoriteUseCase(repository);
const isStoreFavoriteUC = new IsStoreFavoriteUseCase(repository);
const addStoreFavoriteUC = new AddFavoriteStoreUseCase(repository);
const removeStoreFavoriteUC = new RemoveFavoriteStoreUseCase(repository);

export function fetchFavoriteStores(customerId: string): Promise<FavoriteStoreItem[]> {
  return fetchStores.execute(customerId);
}

export function fetchFavoriteProducts(
  customerId: string,
): Promise<FavoriteProductItem[]> {
  return fetchProducts.execute(customerId);
}

export function removeFavorite(customerId: string, productId: string): Promise<void> {
  return removeFavoriteUC.execute({ customerId, productId });
}

export function isProductFavorite(
  customerId: string,
  productId: string,
): Promise<boolean> {
  return isProductFavoriteUC.execute(customerId, productId);
}

export function addFavorite(customerId: string, productId: string): Promise<void> {
  return addFavoriteUC.execute({ customerId, productId });
}

export function isStoreFavorite(
  customerId: string,
  businessId: string,
): Promise<boolean> {
  return isStoreFavoriteUC.execute(customerId, businessId);
}

export function addFavoriteStore(
  customerId: string,
  businessId: string,
): Promise<void> {
  return addStoreFavoriteUC.execute({ customerId, businessId });
}

export function removeFavoriteStore(
  customerId: string,
  businessId: string,
): Promise<void> {
  return removeStoreFavoriteUC.execute({ customerId, businessId });
}
