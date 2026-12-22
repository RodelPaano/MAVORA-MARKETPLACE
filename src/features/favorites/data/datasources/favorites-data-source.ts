import type { ProductItem } from "@/components/ProductCard";
import {
  normalizeStoreFont,
  normalizeStoreTheme,
} from "@/constants/store-customization";
import { AppConstants } from "@/core/constants/app-constants";
import { AppTables } from "@/core/constants/app-tables";
import { RateLimitExceededError, mapError } from "@/core/errors/app-error";
import { AppRateLimits } from "@/core/network/rate-limiter";
import { publicImageUrl, requireSupabase } from "@/core/services/supabase-service";
import type {
  RawFavoriteBusinessDto as RawBusiness,
  RawBranchProductDto as RawBranchProduct,
  RawFavoriteImageDto as RawImage,
  RawFavoriteRowDto as RawFavoriteRow,
} from "@/features/favorites/data/dto/responses/favorite-dto";
import type { FavoriteStoreItem } from "@/features/favorites/data/models/favorite.model";
import type { IFavoritesDataSource } from "@/features/favorites/data/datasources/i-favorites-data-source";

export type { FavoriteStoreItem } from "@/features/favorites/data/models/favorite.model";

const FAVORITE_SELECT = `
  product_id,
  created_at,
  products(
    id,
    name,
    category_id,
    product_images(storage_path, is_primary, sort_order),
    branch_products(selling_price, is_available, stock),
    businesses(business_name, logo_url, store_theme, store_font)
  )
`;

function primaryImagePath(images: RawImage[] | null): string | null {
  if (!images?.length) return null;
  const sorted = [...images].sort((left, right) => {
    if (Boolean(left.is_primary) !== Boolean(right.is_primary)) {
      return left.is_primary ? -1 : 1;
    }
    return (left.sort_order ?? 0) - (right.sort_order ?? 0);
  });
  return sorted[0]?.storage_path ?? null;
}

function lowestAvailablePrice(branchProducts: RawBranchProduct[] | null): number | null {
  const prices = (branchProducts ?? [])
    .filter((item) => item.is_available && (item.stock ?? 0) > 0)
    .map((item) => Number(item.selling_price))
    .filter(Number.isFinite);
  return prices.length ? Math.min(...prices) : null;
}

/** Supabase operations for customer favorites (products and stores). */
export class FavoritesDataSource implements IFavoritesDataSource {
  /** Stores the signed-in customer saved, newest first. */
  async fetchStores(customerId: string): Promise<FavoriteStoreItem[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.favoriteStores)
        .select(
          "business_id, created_at, businesses(id, business_name, logo_url, business_type)",
        )
        .eq("customer_id", customerId)
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;

      return (
        (data ?? []) as unknown as {
          business_id: string;
          businesses:
            | {
                id: string;
                business_name: string;
                logo_url: string | null;
                business_type: string | null;
              }
            | {
                id: string;
                business_name: string;
                logo_url: string | null;
                business_type: string | null;
              }[]
            | null;
        }[]
      )
        .map((row) => {
          const business = Array.isArray(row.businesses)
            ? row.businesses[0] ?? null
            : row.businesses;
          if (!business) return null;
          return {
            id: business.id,
            business_name: business.business_name,
            logo_url: business.logo_url,
            business_type: business.business_type,
          };
        })
        .filter((item): item is FavoriteStoreItem => item !== null);
    } catch (error) {
      throw mapError(error);
    }
  }

  /** Products the signed-in customer saved, newest first. */
  async fetchProducts(customerId: string): Promise<ProductItem[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.favorites)
        .select(FAVORITE_SELECT)
        .eq("customer_id", customerId)
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;

      return ((data ?? []) as unknown as RawFavoriteRow[])
        .map((row): ProductItem | null => {
          const product = row.products;
          if (!product) return null;

          const business = Array.isArray(product.businesses)
            ? product.businesses[0] ?? null
            : product.businesses;
          const imagePath = primaryImagePath(product.product_images);

          return {
            id: product.id,
            name: product.name,
            price: lowestAvailablePrice(product.branch_products),
            category_id: product.category_id,
            image_url: imagePath
              ? publicImageUrl(AppConstants.productImagesBucket, imagePath)
              : null,
            businesses: business
              ? {
                  business_name: business.business_name,
                  logo_url: business.logo_url,
                  store_theme: normalizeStoreTheme(business.store_theme),
                  store_font: normalizeStoreFont(business.store_font),
                }
              : null,
          };
        })
        .filter((item): item is ProductItem => item !== null);
    } catch (error) {
      throw mapError(error);
    }
  }

  async isFavorite(customerId: string, productId: string): Promise<boolean> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.favorites)
        .select("id")
        .eq("customer_id", customerId)
        .eq("product_id", productId)
        .maybeSingle();
      if (error) throw error;
      return Boolean(data);
    } catch (error) {
      throw mapError(error);
    }
  }

  async addFavorite(customerId: string, productId: string): Promise<void> {
    try {
      const { error } = await requireSupabase()
        .from(AppTables.favorites)
        .insert({ customer_id: customerId, product_id: productId });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async isStoreFavorite(customerId: string, businessId: string): Promise<boolean> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.favoriteStores)
        .select("id")
        .eq("customer_id", customerId)
        .eq("business_id", businessId)
        .maybeSingle();
      if (error) throw error;
      return Boolean(data);
    } catch (error) {
      throw mapError(error);
    }
  }

  async addFavoriteStore(customerId: string, businessId: string): Promise<void> {
    try {
      const { error } = await requireSupabase()
        .from(AppTables.favoriteStores)
        .insert({ customer_id: customerId, business_id: businessId });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async removeFavoriteStore(customerId: string, businessId: string): Promise<void> {
    try {
      const { error } = await requireSupabase()
        .from(AppTables.favoriteStores)
        .delete()
        .eq("customer_id", customerId)
        .eq("business_id", businessId);
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async remove(customerId: string, productId: string): Promise<void> {
    try {
      const { error } = await requireSupabase()
        .from(AppTables.favorites)
        .delete()
        .eq("customer_id", customerId)
        .eq("product_id", productId);
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }
}

const dataSource = new FavoritesDataSource();

/** Stores the signed-in customer saved, newest first. */
export async function fetchFavoriteStores(
  customerId: string,
): Promise<FavoriteStoreItem[]> {
  return dataSource.fetchStores(customerId);
}

/** Products the signed-in customer saved, newest first. */
export async function fetchFavoriteProducts(customerId: string): Promise<ProductItem[]> {
  return dataSource.fetchProducts(customerId);
}

export async function removeFavorite(customerId: string, productId: string): Promise<void> {
  if (!AppRateLimits.sensitiveActions.tryRegister(`favorite:${customerId}`)) {
    throw RateLimitExceededError();
  }
  await dataSource.remove(customerId, productId);
}

export async function isProductFavorite(
  customerId: string,
  productId: string,
): Promise<boolean> {
  return dataSource.isFavorite(customerId, productId);
}

export async function addFavorite(
  customerId: string,
  productId: string,
): Promise<void> {
  if (!AppRateLimits.sensitiveActions.tryRegister(`favorite:${customerId}`)) {
    throw RateLimitExceededError();
  }
  await dataSource.addFavorite(customerId, productId);
}

export async function isStoreFavorite(
  customerId: string,
  businessId: string,
): Promise<boolean> {
  return dataSource.isStoreFavorite(customerId, businessId);
}

export async function addFavoriteStore(
  customerId: string,
  businessId: string,
): Promise<void> {
  if (!AppRateLimits.sensitiveActions.tryRegister(`favorite:${customerId}`)) {
    throw RateLimitExceededError();
  }
  await dataSource.addFavoriteStore(customerId, businessId);
}

export async function removeFavoriteStore(
  customerId: string,
  businessId: string,
): Promise<void> {
  if (!AppRateLimits.sensitiveActions.tryRegister(`favorite:${customerId}`)) {
    throw RateLimitExceededError();
  }
  await dataSource.removeFavoriteStore(customerId, businessId);
}

