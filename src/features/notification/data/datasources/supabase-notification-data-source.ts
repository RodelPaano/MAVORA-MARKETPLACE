import { AppTables } from "@/core/constants/app-tables";
import {
  AppError,
  mapError,
  UnauthenticatedError,
} from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import {
  fromTable,
  requireSupabase,
} from "@/core/services/supabase-service";

import type { MarkReadCommandDto } from "../dto/commands/mark-read.command.dto";
import type { GetNotificationsQueryDto } from "../dto/queries/get-notifications.query.dto";
import type { NotificationDto } from "../dto/responses/notification-dto";

import { toNotificationDto } from "../mapper/notification.mapper";
import { NOTIFICATION_LIST_SELECT } from "../selects/notification-list.select";
import type { INotificationDataSource } from "./notification-data-source";
import { assertValidNotificationCursor } from "../validators/notification-cursor.validator";

function asAppError(error: unknown): AppError {
  return error instanceof AppError ? error : mapError(error);
}

/**
 * Supabase implementation of the notification data source.
 *
 * The reads and writes use the `notifications` table with the RLS policies
 * from `0018_notifications.sql` and `0035_security_hardening.sql`:
 * - SELECT: own rows (or admin).
 * - UPDATE: own rows only.
 * - INSERT: revoked from client roles.
 *
 * There are no `mark_notification_read`, `mark_all_notifications_read` or
 * `get_unread_notification_count` functions in the migrations, so this data
 * source must not call them.
 */
export class NotificationDataSourceImpl implements INotificationDataSource {
  /**
   * Resolve the signed-in user from Supabase.
   *
   * The recipient id is never accepted from the client.
   */
  private async currentUserId(): Promise<string> {
    try {
      const { data, error } = await requireSupabase().auth.getUser();

      if (error) throw error;

      const userId = data.user?.id;

      if (!userId) {
        throw UnauthenticatedError();
      }

      return userId;
    } catch (error) {
      throw asAppError(error);
    }
  }

  /** Signed-in user id from the auth session, or null when signed out. */
  async getCurrentUserId(): Promise<string | null> {
    try {
      const { data, error } = await requireSupabase().auth.getUser();
      if (error) throw error;
      return data.user?.id ?? null;
    } catch (error) {
      throw asAppError(error);
    }
  }

  /**
   * Fetch one page of the signed-in user's notifications.
   *
   * Order is `created_at DESC, id DESC`, so the cursor is stable even when two
   * rows share the same timestamp.
   */
  async fetchNotifications(
    params: GetNotificationsQueryDto,
  ): Promise<NotificationDto[]> {
    try {
      const userId = await this.currentUserId();

      let request = fromTable(AppTables.notifications)
        .select(NOTIFICATION_LIST_SELECT)
        .eq("recipient_id", userId);

      if (params.unreadOnly) {
        request = request.eq("is_read", false);
      }

      if (params.before != null) {
        assertValidNotificationCursor(params.before);

        const { createdAt, id } = params.before;

        request = request.or(
          `created_at.lt.${createdAt},and(created_at.eq.${createdAt},id.lt.${id})`,
        );
      }

      const { data, error } = await request
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(params.limit);

      if (error) throw error;

      return (data ?? []).map((row) => toNotificationDto(row));
    } catch (error) {
      throw asAppError(error);
    }
  }

  /** Count the signed-in user's unread notifications. */
  async getUnreadCount(): Promise<number> {
    try {
      const userId = await this.currentUserId();

      const { count, error } = await fromTable(AppTables.notifications)
        .select("id", { count: "exact", head: true })
        .eq("recipient_id", userId)
        .eq("is_read", false);

      if (error) throw error;

      return count ?? 0;
    } catch (error) {
      throw asAppError(error);
    }
  }

  /**
   * Mark one notification as read.
   *
   * The `recipient_id` filter and the RLS update policy both limit the row to
   * the signed-in user. Marking an already read row is a harmless no-op.
   */
  async markRead(command: MarkReadCommandDto): Promise<void> {
    try {
      if (!isUuid(command.notificationId)) {
        throw new Error("Invalid notification ID.");
      }

      const userId = await this.currentUserId();

      const { error } = await fromTable(AppTables.notifications)
        .update({ is_read: true })
        .eq("id", command.notificationId)
        .eq("recipient_id", userId);

      if (error) throw error;
    } catch (error) {
      throw asAppError(error);
    }
  }

  /** Mark every unread notification of the signed-in user as read. */
  async markAllRead(): Promise<void> {
    try {
      const userId = await this.currentUserId();

      const { error } = await fromTable(AppTables.notifications)
        .update({ is_read: true })
        .eq("recipient_id", userId)
        .eq("is_read", false);

      if (error) throw error;
    } catch (error) {
      throw asAppError(error);
    }
  }
}
