import { useCallback, useEffect, useMemo, useState } from 'react';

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

export function useMarketplace(fallback: MarketplaceFallback) {
  const [categories, setCategories] = useState(fallback.categories);
  const [businesses, setBusinesses] = useState(fallback.businesses);
  const [products, setProducts] = useState(fallback.products);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(
    isSupabaseConfigured
      ? null
      : 'Marketplace data is unavailable because Supabase is not configured.',
  );

  const fetchMarketplaceData = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const [categoriesResult, businessesResult, productsResult] = await Promise.allSettled([
        fetchCategories(),
        BusinessController.getActiveBusinesses(),
        ProductController.searchProducts(),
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
        if (productsResult.value.success) {
          setProducts(productsResult.value.data);
        } else {
          failures.push(productsResult.value.error);
        }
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
  }, []);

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
    () => ({ categories, businesses, products, isLoading, error, reload }),
    [categories, businesses, products, isLoading, error, reload],
  );
}
