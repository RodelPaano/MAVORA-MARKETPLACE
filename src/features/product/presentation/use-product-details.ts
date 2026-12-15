import { useCallback, useEffect, useState } from 'react';

import { ProductController } from '@/features/product/presentation/controllers/product.controller';
import type { ProductDetailsEntity } from '@/features/product/domain/entities/product_entity';

export function useProductDetails(productId: string | undefined) {
  const [state, setState] = useState<{
    productId: string;
    reloadVersion: number;
    product: ProductDetailsEntity | null;
    error: string | null;
  } | null>(null);
  const [reloadVersion, setReloadVersion] = useState(0);

  const reload = useCallback(() => setReloadVersion((version) => version + 1), []);

  useEffect(() => {
    let active = true;

    if (!productId) return;

    void ProductController.getProductDetails(productId)
      .then((result) => {
        if (!active) return;
        if (!result.success) {
          setState({
            productId,
            reloadVersion,
            product: null,
            error: result.error,
          });
          return;
        }
        setState({
          productId,
          reloadVersion,
          product: result.data,
          error: result.data ? null : 'This product is no longer available.',
        });
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setState({
          productId,
          reloadVersion,
          product: null,
          error: cause instanceof Error ? cause.message : 'Unable to load this product.',
        });
      });

    return () => {
      active = false;
    };
  }, [productId, reloadVersion]);

  const currentState =
    state &&
    state.productId === productId &&
    state.reloadVersion === reloadVersion
      ? state
      : null;

  return {
    product: currentState?.product ?? null,
    isLoading: Boolean(productId) && !currentState,
    error: !productId
      ? 'Product not found.'
      : currentState?.error ?? null,
    reload,
  };
}
