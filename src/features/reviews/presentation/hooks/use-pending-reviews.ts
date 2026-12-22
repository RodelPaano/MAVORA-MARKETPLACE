import { useCallback, useEffect, useRef, useState } from "react";

import {
  getPendingReviews,
  type PendingReviewItemEntity,
} from "@/features/reviews/presentation/controllers/reviews.controller";

export function usePendingReviews(customerId: string | undefined) {
  const [items, setItems] = useState<PendingReviewItemEntity[]>([]);
  const [error, setError] = useState<string | null>(null);
  const generation = useRef(0);

  const reload = useCallback(async () => {
    const current = ++generation.current;
    if (!customerId) {
      setItems([]);
      setError(null);
      return;
    }
    try {
      const nextItems = await getPendingReviews(customerId);
      if (current !== generation.current) return;
      setItems(nextItems);
      setError(null);
    } catch (cause) {
      if (current === generation.current) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to load your review prompts.",
        );
      }
    }
  }, [customerId]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return reload();
    });
    return () => {
      active = false;
      generation.current += 1;
    };
  }, [reload]);

  const markReviewed = useCallback((orderItemId: string) => {
    setItems((previous) =>
      previous.filter((item) => item.orderItemId !== orderItemId),
    );
  }, []);

  return { items, error, reload, markReviewed };
}
