import { INotificationDataSource } from "../datasources/notification-data-source";
import { INotificationRepository } from "@/features/notification/domain/repositories/notification.repository";
import { NotificationEntity } from "@/features/notification/domain/entities/notification.entity";
import {
  GetNotificationsParams,
  MarkNotificationReadInput,
} from "@/features/notification/domain/inputs/notifications.inputs";
import {
  mapGetNotificationsInputToQueryDto,
  mapNotificationDtoToModel,
  mapNotificationModelToEntity,
} from "../mapper/notification.mapper";

export class NotificationRepositoryImpl implements INotificationRepository {
  constructor(private readonly dataSource: INotificationDataSource) {}

  async getNotifications(
    params: GetNotificationsParams,
  ): Promise<NotificationEntity[]> {
    const dtos = await this.dataSource.fetchNotifications(
      mapGetNotificationsInputToQueryDto(params),
    );

    return dtos
      .map(mapNotificationDtoToModel)
      .map(mapNotificationModelToEntity);
  }

  async getUnreadCount(): Promise<number> {
    return await this.dataSource.getUnreadCount();
  }

  async markRead(input: MarkNotificationReadInput): Promise<void> {
    await this.dataSource.markRead({ notificationId: input.notificationId });
  }

  async markAllRead(): Promise<void> {
    await this.dataSource.markAllRead();
  }

  async getCurrentUserId(): Promise<string | null> {
    return await this.dataSource.getCurrentUserId();
  }
}
