import { MarkReadCommandDto } from "../dto/commands";
import { GetNotificationsQueryDto } from "../dto/queries";
import { NotificationDto } from "../dto/responses/notification-dto";

/**
 * Pure contract – any data‑source (Supabase, HTTP/Axios, etc.)
 * must provide these methods. No validation or business logic lives here.
 */
export interface INotificationDataSource {
  // ----- Queries (reads) -----
  fetchNotifications(params: GetNotificationsQueryDto): Promise<NotificationDto[]>;

  /** The RPC `get_unread_notification_count()` takes no parameters. */
  getUnreadCount(): Promise<number>;

  // ----- Commands (writes) -----
  markRead(command: MarkReadCommandDto): Promise<void>;
  markAllRead(): Promise<void>;

  /** Signed-in user id from the auth session, or null when signed out. */
  getCurrentUserId(): Promise<string | null>;
}
