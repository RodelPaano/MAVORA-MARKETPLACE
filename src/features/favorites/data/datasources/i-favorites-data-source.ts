import type { ProductItem } from "@/components/ProductCard";
import type { FavoriteStoreItem } from "@/features/favorites/data/models/favorite.model";

/** Favorites storage contract for stores and products. */
export interface IFavoritesDataSource {
  fetchStores(customerId: string): Promise<FavoriteStoreItem[]>;
  fetchProducts(customerId: string): Promise<ProductItem[]>;
  isFavorite(customerId: string, productId: string): Promise<boolean>;
  addFavorite(customerId: string, productId: string): Promise<void>;
  isStoreFavorite(customerId: string, businessId: string): Promise<boolean>;
  addFavoriteStore(customerId: string, businessId: string): Promise<void>;
  removeFavoriteStore(customerId: string, businessId: string): Promise<void>;
  remove(customerId: string, productId: string): Promise<void>;
}
