import { usePathname } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import { ReviewPromptModal } from "@/features/reviews/presentation/components/review-prompt-modal";
import { usePendingReviews } from "@/features/reviews/presentation/hooks/use-pending-reviews";

/**
 * Shows the review pop-up automatically when the signed-in customer has
 * delivered/picked-up items that are not reviewed yet. It reloads when the
 * customer opens a new screen or brings the app back to the foreground.
 */
export function ReviewPromptHost() {
  const pathname = usePathname();
  const { user } = useAuth();
  const customerId = user?.id;
  const { items, reload, markReviewed } = usePendingReviews(customerId);
  const [skippedIds, setSkippedIds] = useState<string[]>([]);
  const firstPathname = useRef(true);

  useEffect(() => {
    if (firstPathname.current) {
      firstPathname.current = false;
      return;
    }
    if (customerId) void reload();
  }, [pathname, customerId, reload]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active" && customerId) void reload();
    });
    return () => subscription.remove();
  }, [customerId, reload]);

  const skipCurrent = useCallback((orderItemId: string) => {
    setSkippedIds((previous) =>
      previous.includes(orderItemId) ? previous : [...previous, orderItemId],
    );
  }, []);

  const current =
    items.find((item) => !skippedIds.includes(item.orderItemId)) ?? null;

  if (!customerId || !current) return null;

  return (
    <ReviewPromptModal
      key={current.orderItemId}
      visible
      customerId={customerId}
      item={current}
      onSkip={() => skipCurrent(current.orderItemId)}
      onSubmitted={markReviewed}
    />
  );
}
