import type { NotificationEntity } from "../entities/notification.entity";

import type {
  GetNotificationsParams,
  MarkNotificationReadInput,
} from "../inputs/notifications.inputs";

export interface INotificationRepository {
  getNotifications(
    input: GetNotificationsParams,
  ): Promise<NotificationEntity[]>;

  getUnreadCount(): Promise<number>;

  markRead(input: MarkNotificationReadInput): Promise<void>;

  markAllRead(): Promise<void>;

  getCurrentUserId(): Promise<string | null>;
}
