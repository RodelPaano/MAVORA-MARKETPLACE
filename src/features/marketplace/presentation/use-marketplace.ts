import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { isSupabaseConfigured } from '@/core/config/environment';
import { fetchCategories, type Category } from '@/features/marketplace/presentation/controllers/category.controller';
import { BusinessController } from '@/features/marketplace/presentation/controllers/business.controller';
import type { BusinessEntity } from '@/features/marketplace/domain/entities/business_entity';
import { ProductController } from '@/features/product/presentation/controllers/product.controller';
import type { ProductEntity } from '@/features/product/domain/entities/product_entity';

export type MarketplaceFallback = {
  categories: Category[];
  businesses: BusinessEntity[];
  products: ProductEntity[];
};

function createFeedSeed(customerId: string | undefined) {
  // Use customerId for consistent ordering on refresh,
  // but different customers get different order.
  // If no customerId (guest), use a stable hash so guests see same order.
  const id = customerId ?? 'guest';
  return id;
}

export function useMarketplace(
  fallback: MarketplaceFallback,
  customerId?: string | null,
) {
  const [categories, setCategories] = useState(fallback.categories);
  const [businesses, setBusinesses] = useState(fallback.businesses);
  const [products, setProducts] = useState(fallback.products);
  const [popularProducts, setPopularProducts] = useState<ProductEntity[]>([]);
  const feedSupportedRef = useRef(true);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(
    isSupabaseConfigured
      ? null
      : 'Marketplace data is unavailable because Supabase is not configured.',
  );

  const fetchProducts = useCallback(async (): Promise<{
    products: ProductEntity[];
    popularProducts: ProductEntity[];
  }> => {
    if (feedSupportedRef.current) {
      const feedResult = await ProductController.getMarketplaceFeed(createFeedSeed(customerId ?? undefined));
      if (feedResult.success && feedResult.data) {
        return {
          products: feedResult.data.products,
          popularProducts: feedResult.data.popularProducts,
        };
      }
      // The ranking RPC is not available yet. Keep the old product list.
      feedSupportedRef.current = false;
    }
    const fallbackResult = await ProductController.searchProducts();
    if (!fallbackResult.success) {
      throw new Error(fallbackResult.error || 'Unable to load marketplace products.');
    }
    return { products: fallbackResult.data, popularProducts: [] };
  }, [customerId]);

  const fetchMarketplaceData = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const [categoriesResult, businessesResult, productsResult] = await Promise.allSettled([
        fetchCategories(),
        BusinessController.getActiveBusinesses(),
        fetchProducts(),
      ]);

      const failures: string[] = [];
      if (categoriesResult.status === 'fulfilled') {
        setCategories(categoriesResult.value);
      } else {
        failures.push(
          categoriesResult.reason instanceof Error
            ? categoriesResult.reason.message
            : 'Unable to load marketplace categories.',
        );
      }

      if (businessesResult.status === 'fulfilled') {
        if (businessesResult.value.success) {
          setBusinesses(businessesResult.value.data);
        } else {
          failures.push(businessesResult.value.error);
        }
      } else {
        failures.push(
          businessesResult.reason instanceof Error
            ? businessesResult.reason.message
            : 'Unable to load marketplace stores.',
        );
      }

      if (productsResult.status === 'fulfilled') {
        setProducts(productsResult.value.products);
        setPopularProducts(productsResult.value.popularProducts);
      } else {
        failures.push(
          productsResult.reason instanceof Error
            ? productsResult.reason.message
            : 'Unable to load marketplace products.',
        );
      }

      if (failures.length > 0) setError(failures.join(' '));
    } finally {
      setIsLoading(false);
    }
  }, [fetchProducts]);

  const reload = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setError('Marketplace data is unavailable because Supabase is not configured.');
      return;
    }

    setIsLoading(true);
    setError(null);
    await fetchMarketplaceData();
  }, [fetchMarketplaceData]);

  useEffect(() => {
    void fetchMarketplaceData();
  }, [fetchMarketplaceData]);

  return useMemo(
    () => ({
      categories,
      businesses,
      products,
      popularProducts,
      isLoading,
      error,
      reload,
    }),
    [categories, businesses, products, popularProducts, isLoading, error, reload, customerId],
  );
}
