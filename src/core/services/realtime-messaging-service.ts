import { RateLimitExceededError, mapError } from "@/core/errors/app-error";
import { logger } from "@/core/logger";
import { AppRateLimits } from "@/core/network/rate-limiter";
import { supabase } from "@/core/supabase/supabase_client";
import type { RealtimeChannel, Subscription } from "@supabase/supabase-js";

/**
 * Service for handling realtime messaging / conversation updates
 * Works with Supabase Realtime subscriptions
 * Encapsulates channel management so presentation code doesn't import Supabase directly.
 */
export class RealtimeMessagingService {
  private static instance: RealtimeMessagingService;

  private _conversationChannels: Map<string, RealtimeChannel> = new Map();
  private _messageListeners: Map<string, Set<(payload: any) => void>> = new Map();
  private _isInitialized = false;

  // Private constructor to enforce singleton pattern
  private constructor() {}

  /** Get the singleton instance */
  public static getInstance(): RealtimeMessagingService {
    if (!RealtimeMessagingService.instance) {
      RealtimeMessagingService.instance = new RealtimeMessagingService();
    }
    return RealtimeMessagingService.instance;
  }

  /** Initialize the service */
  public async initialize(): Promise<void> {
    if (this._isInitialized) return;
    if (!supabase) {
      logger.warn("Supabase client is not initialized");
      return;
    }

    this._isInitialized = true;
    logger.debug("RealtimeMessagingService initialized");
  }

  /** Subscribe to new messages for a conversation */
  public subscribeToConversation(
    conversationId: string,
    callback: (payload: any) => void
  ): () => void {
    // Apply rate limiting for realtime subscription setup
    if (!AppRateLimits.globalRpc.tryRegister(`conv-${conversationId}`)) {
      logger.warn(`Rate limit exceeded for conversation ${conversationId}`);
      return () => {};
    }

    // Check if already subscribed to this conversation
    if (this._conversationChannels.has(conversationId)) {
      // Already have a subscription, just add the listener
      const listeners = this._messageListeners.get(conversationId) || new Set();
      listeners.add(callback);
      this._messageListeners.set(conversationId, listeners);
      return () => {
        listeners.delete(callback);
        if (listeners.size === 0) {
          this._messageListeners.delete(conversationId);
        }
      };
    }

    // Create new channel
    const channel = supabase!.channel(`conversation-${conversationId}`);

    channel.on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "messages",
        filter: `conversation_id=eq.${conversationId}`,
      },
      (payload) => {
        logger.debug(`New message in conversation ${conversationId}`, { payload });
        const listeners = this._messageListeners.get(conversationId) || new Set();
        listeners.forEach((listener) => {
          try {
            listener(payload);
          } catch (error) {
            logger.error(`Error in messaging listener for ${conversationId}:`, { error });
          }
        });
      }
    );

    channel.subscribe();

    // Store channel and listeners
    this._conversationChannels.set(conversationId, channel);
    this._messageListeners.set(conversationId, new Set([callback]));

    // Return unsubscribe function
    return () => {
      this._conversationChannels.get(conversationId)?.unsubscribe();
      this._conversationChannels.delete(conversationId);
      const listeners = this._messageListeners.get(conversationId);
      if (listeners) {
        listeners.delete(callback);
        if (listeners.size === 0) {
          this._messageListeners.delete(conversationId);
        }
      }
    };
  }

  /** Unsubscribe from all conversations */
  public dispose(): void {
    this._conversationChannels.forEach((channel) => {
      channel.unsubscribe();
    });
    this._conversationChannels.clear();
    this._messageListeners.clear();
    this._isInitialized = false;
    logger.debug("RealtimeMessagingService disposed");
  }
}

/** Export singleton instance for convenience */
export const realtimeMessagingService = RealtimeMessagingService.getInstance();