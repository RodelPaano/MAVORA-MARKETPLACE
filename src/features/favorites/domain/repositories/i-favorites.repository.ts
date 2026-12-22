import type {
  FavoriteProductEntity,
  FavoriteStoreEntity,
} from "../entities/favorite.entity";
import type {
  FavoriteProductInput,
  FavoriteStoreInput,
} from "../inputs/favorite.inputs";

export interface IFavoritesRepository {
  fetchStores(customerId: string): Promise<FavoriteStoreEntity[]>;
  fetchProducts(customerId: string): Promise<FavoriteProductEntity[]>;
  isFavorite(customerId: string, productId: string): Promise<boolean>;
  addFavorite(input: FavoriteProductInput): Promise<void>;
  removeFavorite(input: FavoriteProductInput): Promise<void>;
  isStoreFavorite(input: FavoriteStoreInput): Promise<boolean>;
  addFavoriteStore(input: FavoriteStoreInput): Promise<void>;
  removeFavoriteStore(input: FavoriteStoreInput): Promise<void>;
}
