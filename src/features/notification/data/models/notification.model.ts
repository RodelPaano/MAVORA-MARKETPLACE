/**
 * Row shape after mapping the database DTO (snake_case) to camelCase.
 * It is a plain mirror of the `notifications` table columns.
 */
export interface NotificationModel {
  readonly id: string;
  readonly recipientId: string;
  /** Raw database value. It is narrowed to `NotificationType` at the entity. */
  readonly type: string;
  readonly title: string;
  readonly body: string;
  readonly isRead: boolean;
  readonly entityType: string | null;
  readonly entityId: string | null;
  /** Set when the notification was delivered to the device. */
  readonly sentAt: Date | null;
  readonly createdAt: Date;
}
