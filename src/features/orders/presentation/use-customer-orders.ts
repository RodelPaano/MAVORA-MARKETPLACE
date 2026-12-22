import { useCallback, useEffect, useRef, useState } from "react";

import {
  cancelCustomerOrder,
  fetchCustomerOrders,
  type CustomerOrder,
} from "@/features/orders/presentation/controllers/customer-orders.controller";

export function useCustomerOrders(customerId: string | undefined) {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(customerId));
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestGeneration = useRef(0);

  const reload = useCallback(async () => {
    const generation = ++requestGeneration.current;
    if (!customerId) {
      setOrders([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const nextOrders = await fetchCustomerOrders(customerId);
      if (generation === requestGeneration.current) setOrders(nextOrders);
    } catch (cause) {
      if (generation === requestGeneration.current) {
        setError(cause instanceof Error ? cause.message : "Unable to load your orders.");
      }
    } finally {
      if (generation === requestGeneration.current) setIsLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      setOrders([]);
      return reload();
    });
    return () => {
      active = false;
      requestGeneration.current += 1;
    };
  }, [reload]);

  const cancelOrder = useCallback(
    async (orderId: string) => {
      setIsMutating(true);
      setError(null);
      try {
        await cancelCustomerOrder(orderId);
        await reload();
        return true;
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to cancel this order.");
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [reload],
  );

  return { orders, error, isLoading, isMutating, reload, cancelOrder };
}
