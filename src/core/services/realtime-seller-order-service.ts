import { logger } from "@/core/logger";
import { supabase } from "@/core/supabase/supabase_client";
import { AppRateLimits } from "@/core/network/rate-limiter";
import type { RealtimeChannel } from "@supabase/supabase-js";

/**
 * Service for seller order realtime updates.
 * Encapsulates Supabase channel logic so presentation doesn't import Supabase.
 */
export class RealtimeSellerOrderService {
  private static instance: RealtimeSellerOrderService;

  private _channel: RealtimeChannel | null = null;
  private _listeners: Set<(eventType: string, row: Record<string, unknown>) => void> = new Set();
  private _liveListeners: Set<(isLive: boolean) => void> = new Set();
  private _currentBusinessIds: string = "";
  private _isInitialized = false;

  private constructor() {}

  public static getInstance(): RealtimeSellerOrderService {
    if (!RealtimeSellerOrderService.instance) {
      RealtimeSellerOrderService.instance = new RealtimeSellerOrderService();
    }
    return RealtimeSellerOrderService.instance;
  }

  /**
   * Subscribe to orders for businesses.
   * If businessIds change, old channel is cleaned up and new one created.
   */
  public subscribe(
    businessIds: readonly string[],
    onChange: (eventType: string, row: Record<string, unknown>) => void,
    onLiveChange?: (isLive: boolean) => void,
  ): () => void {
    const key = businessIds.join(",");

    // Re-subscribe if businessIds changed
    if (this._currentBusinessIds !== key) {
      this._cleanupChannel();
      this._currentBusinessIds = key;
    }

    this._listeners.add(onChange);
    if (onLiveChange) this._liveListeners.add(onLiveChange);

    if (!this._channel && key) {
      this._createChannel(key);
    }

    // Return unsubscribe
    return () => {
      this._listeners.delete(onChange);
      if (onLiveChange) this._liveListeners.delete(onLiveChange);
      if (this._listeners.size === 0) {
        this._cleanupChannel();
      }
    };
  }

  private _createChannel(key: string): void {
    if (!supabase) return;

    // Rate limit check
    try {
      AppRateLimits.globalRpc.tryRegister(`seller-orders-${key}`);
    } catch {
      return;
    }

    const channel = supabase.channel(`seller-orders-${key}`);

    for (const businessId of key.split(",")) {
      if (!businessId) continue;
      channel.on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `business_id=eq.${businessId}`,
        },
        (payload) => {
          this._listeners.forEach((listener) => {
            try {
              listener(
                (payload as unknown as { eventType: string }).eventType,
                ((payload as unknown as { new: Record<string, unknown> }).new ?? {}) as Record<string, unknown>,
              );
            } catch (error) {
              logger.error("Error in seller order listener:", { error });
            }
          });
        },
      );
    }

    channel.subscribe((status) => {
      const isLive = status === "SUBSCRIBED";
      this._liveListeners.forEach((listener) => {
        try {
          listener(isLive);
        } catch (error) {
          logger.error("Error in seller order live listener:", { error });
        }
      });
    });

    this._channel = channel;
  }

  private _cleanupChannel(): void {
    if (this._channel && supabase) {
      void supabase.removeChannel(this._channel);
      this._channel = null;
    }
    this._liveListeners.forEach((listener) => {
      try {
        listener(false);
      } catch {}
    });
  }

  public dispose(): void {
    this._cleanupChannel();
    this._listeners.clear();
    this._liveListeners.clear();
    this._currentBusinessIds = "";
    this._isInitialized = false;
  }

  public initialize(): Promise<void> {
    this._isInitialized = true;
    return Promise.resolve();
  }
}

export const realtimeSellerOrderService = RealtimeSellerOrderService.getInstance();