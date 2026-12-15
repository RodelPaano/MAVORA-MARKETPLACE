import { RateLimitExceededError, mapError } from "@/core/errors/app-error";
import { logger } from "@/core/logger";
import { AppRateLimits } from "@/core/network/rate-limiter";
import { supabase } from "@/core/supabase/supabase_client";
import type { RealtimeChannel } from "@supabase/supabase-js";

/**
 * Service for handling realtime order updates and push notifications
 * Works with Supabase Realtime subscriptions
 */
export class RealtimeOrderNotificationService {
  private static instance: RealtimeOrderNotificationService;

  private _ordersChannel: RealtimeChannel | null = null;
  private _notificationsChannel: RealtimeChannel | null = null;
  private _isInitialized = false;
  private _notificationListeners: Set<(payload: any) => void> = new Set();

  // Private constructor to enforce singleton pattern
  private constructor() {}

  /** Get the singleton instance */
  public static getInstance(): RealtimeOrderNotificationService {
    if (!RealtimeOrderNotificationService.instance) {
      RealtimeOrderNotificationService.instance =
        new RealtimeOrderNotificationService();
    }
    return RealtimeOrderNotificationService.instance;
  }

  /** Initialize realtime subscriptions */
  public async initialize(): Promise<void> {
    if (this._isInitialized) return;
    if (!supabase) {
      logger.warn("Supabase client is not initialized");
      return;
    }

    this._isInitialized = true;

    const userId = await this.getCurrentUserId();
    if (!userId) return;

    // Subscribe to order changes
    await this._subscribeToOrders(userId);

    // Subscribe to notifications
    await this._subscribeToNotifications(userId);
  }

  /** Get current user ID */
  private async getCurrentUserId(): Promise<string | null> {
    if (!supabase) return null;
    try {
      const { data } = await supabase.auth.getSession();
      return data.session?.user.id ?? null;
    } catch (error) {
      logger.debug("Error getting current user ID:", { error });
      return null;
    }
  }

  /** Subscribe to order changes for the current user */
  private async _subscribeToOrders(userId: string): Promise<void> {
    if (!supabase) return;

    // Apply rate limiting for realtime subscription setup
    if (!AppRateLimits.globalRpc.tryRegister(userId)) {
      throw RateLimitExceededError();
    }

    // Subscribe to order changes for customer orders
    this._ordersChannel = supabase
      .channel("orders_changes")
      .on(
        "postgres_changes",
        {
          event: "*", // equivalent to PostgresChangeEvent.all
          schema: "public",
          table: "orders",
          filter: `customer_id=eq.${userId}`,
        },
        (payload) => {
          this._handleOrderChange(payload, userId, true);
        },
      )
      .subscribe();

    // Also subscribe to orders for seller's businesses
    try {
      const businesses = await this._getSellerBusinesses(userId);
      if (businesses.length > 0) {
        for (const businessId of businesses) {
          // Apply rate limiting for each additional subscription
          if (!AppRateLimits.globalRpc.tryRegister(`${userId}-${businessId}`)) {
            throw RateLimitExceededError();
          }

          supabase
            .channel(`orders_seller_${businessId}`)
            .on(
              "postgres_changes",
              {
                event: "*",
                schema: "public",
                table: "orders",
                filter: `business_id=eq.${businessId}`,
              },
              (payload) => {
                this._handleOrderChange(payload, userId, false);
              },
            )
            .subscribe();
        }
      }
    } catch (error) {
      logger.debug("Error subscribing to seller businesses:", { error });
      // Continue with customer subscriptions even if seller fails
    }
  }

  /** Get businesses owned by the seller */
  private async _getSellerBusinesses(userId: string): Promise<string[]> {
    if (!supabase) return [];
    try {
      const { data, error } = await supabase
        .from("businesses")
        .select("id")
        .eq("owner_id", userId);

      if (error) throw mapError(error);
      return data.map((business: any) => business.id);
    } catch (error) {
      logger.debug("Error fetching seller businesses:", { error });
      return [];
    }
  }

  /** Subscribe to notification changes */
  private async _subscribeToNotifications(userId: string): Promise<void> {
    if (!supabase) return;

    // Apply rate limiting for realtime subscription setup
    if (!AppRateLimits.globalRpc.tryRegister(`${userId}-notifications`)) {
      throw RateLimitExceededError();
    }

    this._notificationsChannel = supabase
      .channel("notifications_changes")
      .on(
        "postgres_changes",
        {
          event: "INSERT", // equivalent to PostgresChangeEvent.insert
          schema: "public",
          table: "notifications",
          filter: `recipient_id=eq.${userId}`,
        },
        (payload) => {
          this._handleNewNotification(payload);
        },
      )
      .subscribe();
  }

  /** Handle order change events */
  private _handleOrderChange(
    payload: any, // Using any to avoid type issues for now
    userId: string,
    isCustomer: boolean,
  ): void {
    const newRecord = payload.newRecord;
    const oldRecord = payload.oldRecord;

    if (!newRecord) return;

    const orderStatus = newRecord.status as string | undefined;
    const oldStatus = oldRecord?.status as string | undefined;
    const orderId = newRecord.id as string;
    const businessId = newRecord.business_id as string | undefined;

    // Explicitly use userId to prevent unused variable warning
    const userIdForLog = userId;

    logger.debug(
      `Realtime order change: orderId=${orderId}, userId=${userIdForLog}, status=${orderStatus} (was: ${oldStatus})`,
      { isCustomer },
    );

    // Notify listeners based on role
    if (isCustomer && orderStatus !== undefined && orderStatus !== oldStatus) {
      // Customer order status changed
      this._notifyOrderStatusChange(orderId, orderStatus, oldStatus, true);
    } else if (
      !isCustomer &&
      orderStatus !== undefined &&
      orderStatus !== oldStatus
    ) {
      // Seller order status changed
      this._notifyOrderStatusChange(
        orderId,
        orderStatus,
        oldStatus,
        false,
        businessId,
      );
    }
  }

  /** Handle new notification */
  private _handleNewNotification(payload: any): void {
    const record = payload.newRecord;
    if (!record) return;

    logger.debug("New notification received:", { notificationId: record.id });

    // Notify all registered listeners
    this._notificationListeners.forEach(listener => {
      try {
        listener(payload);
      } catch (error) {
        logger.error("Error in notification listener:", { error });
      }
    });
  }

  /**
   * Register a callback for new notifications
   * @returns Unsubscribe function
   */
  public onNewNotification(callback: (payload: any) => void): () => void {
    this._notificationListeners.add(callback);
    return () => this._notificationListeners.delete(callback);
  }

  /** Notify about order status change */
  private _notifyOrderStatusChange(
    orderId: string,
    newStatus: string,
    oldStatus: string | undefined,
    isCustomer: boolean,
    businessId?: string,
  ): void {
    // This will be used by providers to trigger UI updates
    // The actual UI update is handled by the respective providers listening to this
    // In a more complete implementation, we might use an event emitter or callback system
    logger.debug(
      `Order status change notification: ${orderId} -> ${newStatus}`,
      {
        isCustomer,
        businessId,
        oldStatus,
      },
    );
  }

  /** Dispose subscriptions */
  public dispose(): void {
    if (!supabase) return;

    if (this._ordersChannel) {
      supabase.removeChannel(this._ordersChannel);
      this._ordersChannel = null;
    }
    if (this._notificationsChannel) {
      supabase.removeChannel(this._notificationsChannel);
      this._notificationsChannel = null;
    }
    this._isInitialized = false;
  }
}

// Export a singleton instance for convenience
export const realtimeOrderNotificationService =
  RealtimeOrderNotificationService.getInstance();
