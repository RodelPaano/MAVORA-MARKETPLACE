export const NOTIFICATION_TYPES = [
  "order_placed",
  "order_confirmed",
  "order_preparing",
  "order_ready",
  "order_out_for_delivery",
  "order_delivered",
  "order_picked_up",
  "order_cancelled",
  "order_received",
  "order_payment_pending",
  "order_payment_approved",
  "order_payment_rejected",
  "low_stock",
  "subscription_expiring",
  "subscription_expired",
  "payment_approved",
  "payment_rejected",
  "application_approved",
  "application_rejected",
  "application_submitted",
  "payment_submitted",
  "business_approved",
  "business_rejected",
  "system",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

/** Used when the database holds a type this app version does not know. */
export const FALLBACK_NOTIFICATION_TYPE: NotificationType = "system";

export function isNotificationType(value: string): value is NotificationType {
  return (NOTIFICATION_TYPES as readonly string[]).includes(value);
}

export function toNotificationType(value: string): NotificationType {
  return isNotificationType(value) ? value : FALLBACK_NOTIFICATION_TYPE;
}

export interface NotificationEntity {
  readonly id: string;
  readonly recipientId: string;
  readonly type: NotificationType;
  readonly title: string;
  readonly body: string;
  readonly isRead: boolean;
  /** Related row type, for example `order` or `business`. */
  readonly entityType: string | null;
  /** Related row id. Use it with `entityType` to open the deep link. */
  readonly entityId: string | null;
  readonly sentAt: Date | null;
  readonly createdAt: Date;
}
