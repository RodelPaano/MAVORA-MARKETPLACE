import { useCallback, useEffect, useRef, useState } from "react";

import {
  fetchCustomerCarts,
  removeCustomerCartItem,
  updateCustomerCartItem,
  type CustomerCart,
} from "@/features/cart/presentation/controllers/cart.controller";

export function useCart(customerId: string | undefined) {
  const [carts, setCarts] = useState<CustomerCart[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(customerId));
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestGeneration = useRef(0);

  const reload = useCallback(async () => {
    const generation = ++requestGeneration.current;
    if (!customerId) {
      setCarts([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const nextCarts = await fetchCustomerCarts(customerId);
      if (generation === requestGeneration.current) setCarts(nextCarts);
    } catch (cause) {
      if (generation === requestGeneration.current) {
        setError(cause instanceof Error ? cause.message : "Unable to load your cart.");
      }
    } finally {
      if (generation === requestGeneration.current) setIsLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    void Promise.resolve().then(reload);
    return () => {
      requestGeneration.current += 1;
    };
  }, [reload]);

  const updateQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      setIsMutating(true);
      setError(null);
      try {
        await updateCustomerCartItem(itemId, quantity);
        await reload();
        return true;
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to update the cart.");
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [reload],
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      setIsMutating(true);
      setError(null);
      try {
        await removeCustomerCartItem(itemId);
        await reload();
        return true;
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to remove the item.");
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [reload],
  );

  return { carts, error, isLoading, isMutating, reload, updateQuantity, removeItem };
}
