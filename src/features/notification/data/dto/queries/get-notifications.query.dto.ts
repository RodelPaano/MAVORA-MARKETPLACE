import type { NotificationCursor } from "@/features/notification/domain/inputs/notifications.inputs";

/**
 * Data layer request for the notification list.
 *
 * `before` is validated before it reaches a PostgREST filter.
 */
export interface GetNotificationsQueryDto {
  readonly limit: number;
  readonly unreadOnly: boolean;
  readonly before: NotificationCursor | null;
}
