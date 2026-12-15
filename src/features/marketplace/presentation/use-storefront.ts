import { useCallback, useEffect, useState } from 'react';

import { BusinessController } from '@/features/marketplace/presentation/controllers/business.controller';
import type { StorefrontEntity } from '@/features/marketplace/domain/entities/business_entity';

export function useStorefront(businessId: string | undefined) {
  const [state, setState] = useState<{
    businessId: string;
    reloadVersion: number;
    storefront: StorefrontEntity | null;
    error: string | null;
  } | null>(null);
  const [reloadVersion, setReloadVersion] = useState(0);

  const reload = useCallback(() => setReloadVersion((version) => version + 1), []);

  useEffect(() => {
    let active = true;

    if (!businessId) return;

    void BusinessController.getStorefront(businessId)
      .then((result) => {
        if (!active) return;
        if (!result.success) {
          setState({
            businessId,
            reloadVersion,
            storefront: null,
            error: result.error,
          });
          return;
        }
        setState({
          businessId,
          reloadVersion,
          storefront: result.data,
          error: result.data ? null : 'This store is no longer available.',
        });
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setState({
          businessId,
          reloadVersion,
          storefront: null,
          error: cause instanceof Error ? cause.message : 'Unable to load this store.',
        });
      });

    return () => {
      active = false;
    };
  }, [businessId, reloadVersion]);

  const currentState =
    state &&
    state.businessId === businessId &&
    state.reloadVersion === reloadVersion
      ? state
      : null;

  return {
    storefront: currentState?.storefront ?? null,
    isLoading: Boolean(businessId) && !currentState,
    error: !businessId
      ? 'Store not found.'
      : currentState?.error ?? null,
    reload,
  };
}
