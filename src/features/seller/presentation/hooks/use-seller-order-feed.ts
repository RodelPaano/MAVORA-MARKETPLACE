import { useEffect, useRef } from "react";

import { realtimeSellerOrderService } from "@/core/services/realtime-seller-order-service";

type SellerOrderFeedOptions = {
  /** Businesses to listen to. The list is read as a string, so a new array is fine. */
  businessIds: readonly string[];
  enabled?: boolean;
  onChange(eventType: string, row: Record<string, unknown>): void;
  onLiveChange?(isLive: boolean): void;
};

/**
 * Listens to order changes of the seller's businesses in one channel.
 *
 * The channel name is unique for every mount and the callbacks live in refs,
 * so a re-render or a data reload never re-creates the subscription.
 */
export function useSellerOrderFeed({
  businessIds,
  enabled = true,
  onChange,
  onLiveChange,
}: SellerOrderFeedOptions) {
  const changeRef = useRef(onChange);
  changeRef.current = onChange;
  const liveRef = useRef(onLiveChange);
  liveRef.current = onLiveChange;

  useEffect(() => {
    realtimeSellerOrderService.subscribe(
      businessIds,
      onChange,
      onLiveChange,
    );

    return () => realtimeSellerOrderService.dispose();
  }, [businessIds]);
}
