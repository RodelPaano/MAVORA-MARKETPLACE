import { useCallback, useEffect, useState } from "react";

import {
  getProductReviews,
  type ProductReviewEntity,
} from "@/features/reviews/presentation/controllers/reviews.controller";

export function useProductReviews(productId: string | undefined) {
  const [state, setState] = useState<{
    productId: string;
    reloadVersion: number;
    reviews: ProductReviewEntity[];
    error: string | null;
  } | null>(null);
  const [reloadVersion, setReloadVersion] = useState(0);

  const reload = useCallback(
    () => setReloadVersion((version) => version + 1),
    [],
  );

  useEffect(() => {
    let active = true;
    if (!productId) return;

    void getProductReviews(productId)
      .then((reviews) => {
        if (!active) return;
        setState({ productId, reloadVersion, reviews, error: null });
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setState({
          productId,
          reloadVersion,
          reviews: [],
          error:
            cause instanceof Error
              ? cause.message
              : "Unable to load product reviews.",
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
  const reviews = currentState?.reviews ?? [];
  const total = reviews.length;
  const averageRating = total
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / total
    : 0;

  return {
    reviews,
    reviewCount: total,
    averageRating,
    isLoading: Boolean(productId) && !currentState,
    error: currentState?.error ?? null,
    reload,
  };
}
