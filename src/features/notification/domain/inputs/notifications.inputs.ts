/**
 * Keyset pagination cursor: the last row of the previous page.
 *
 * `createdAt` is an ISO date-time string and `id` is a UUID.
 */
export interface NotificationCursor {
  readonly createdAt: string;
  readonly id: string;
}

/** Default and maximum page sizes for notification queries. */
export const DEFAULT_NOTIFICATION_LIMIT = 20;
export const MAX_NOTIFICATION_LIMIT = 50;

/**
 * Raw request from the UI.
 *
 * There is no recipient id: the data layer reads the signed-in user from the
 * session and RLS scopes the rows. A client supplied id is never trusted.
 */
export interface GetNotificationsInputs {
  readonly limit?: number;
  readonly unreadOnly?: boolean;
  readonly before?: NotificationCursor | null;
}

/** Normalized request. Values are always present and in range here. */
export interface GetNotificationsParams {
  readonly limit: number;
  readonly unreadOnly: boolean;
  readonly before: NotificationCursor | null;
}

export interface MarkNotificationReadInput {
  readonly notificationId: string;
}

/** Input for the unread count. The RPC takes no parameters. */
export type GetUnreadCountInputs = Readonly<Record<string, never>>;

/** Input for "mark all notifications as read". The RPC takes no parameters. */
export type MarkAllReadInputs = Readonly<Record<string, never>>;
