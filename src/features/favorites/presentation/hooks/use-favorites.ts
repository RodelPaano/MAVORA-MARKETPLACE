import { useCallback, useEffect, useRef, useState } from "react";
import {
  fetchFavoriteProducts,
  fetchFavoriteStores,
  removeFavorite,
  removeFavoriteStore,
  type FavoriteProductItem,
  type FavoriteStoreItem,
} from "@/features/favorites/presentation/controllers/favorites.controller";

export function useFavorites(customerId: string | undefined) {
  const [stores, setStores] = useState<FavoriteStoreItem[]>([]);
  const [products, setProducts] = useState<FavoriteProductItem[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(customerId));
  const [error, setError] = useState<string | null>(null);
  const generation = useRef(0);

  const reload = useCallback(async () => {
    const current = ++generation.current;
    if (!customerId) {
      setStores([]);
      setProducts([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const [nextStores, nextProducts] = await Promise.all([
        fetchFavoriteStores(customerId),
        fetchFavoriteProducts(customerId),
      ]);
      if (current !== generation.current) return;
      setStores(nextStores);
      setProducts(nextProducts);
    } catch (cause) {
      if (current === generation.current) {
        setError(cause instanceof Error ? cause.message : "Unable to load favorites.");
      }
    } finally {
      if (current === generation.current) setIsLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    void reload();
    return () => {
      generation.current += 1;
    };
  }, [reload]);

  const removeProduct = useCallback(
    async (productId: string) => {
      if (!customerId) return;
      await removeFavorite(customerId, productId);
      await reload();
    },
    [customerId, reload],
  );

  const removeStore = useCallback(
    async (businessId: string) => {
      if (!customerId) return;
      await removeFavoriteStore(customerId, businessId);
      await reload();
    },
    [customerId, reload],
  );

  return { stores, products, isLoading, error, reload, removeProduct, removeStore };
}
