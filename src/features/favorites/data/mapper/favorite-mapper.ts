import type { FavoriteStoreItem } from "../models/favorite.model";
import type {
  FavoriteProductEntity,
  FavoriteStoreEntity,
} from "../../domain/entities/favorite.entity";

export function mapFavoriteStoreModelToEntity(
  model: FavoriteStoreItem,
): FavoriteStoreEntity {
  return {
    id: model.id,
    business_name: model.business_name,
    logo_url: model.logo_url,
    business_type: model.business_type,
  };
}

export function mapFavoriteProductModelToEntity(
  model: FavoriteProductEntity,
): FavoriteProductEntity {
  return { ...model };
}
