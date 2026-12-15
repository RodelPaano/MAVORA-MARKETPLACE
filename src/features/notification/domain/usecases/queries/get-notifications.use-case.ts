import { NotificationEntity } from "@/features/notification/domain/entities/notification.entity";
import { GetNotificationsInputs } from "@/features/notification/domain/inputs/notifications.inputs";
import { INotificationRepository } from "@/features/notification/domain/repositories/notification.repository";
import {
  DEFAULT_NOTIFICATION_LIMIT,
  MAX_NOTIFICATION_LIMIT,
} from "@/features/notification/domain/inputs/notifications.inputs";

export class GetNotificationsUseCase {
  constructor(private readonly repository: INotificationRepository) {}

  async execute(
    inputs: GetNotificationsInputs = {},
  ): Promise<NotificationEntity[]> {
    const requested = Math.trunc(inputs.limit ?? DEFAULT_NOTIFICATION_LIMIT);

    // Defaults and bounds, so the query never gets an empty or huge page.
    const limit = Number.isFinite(requested)
      ? Math.min(Math.max(requested, 1), MAX_NOTIFICATION_LIMIT)
      : DEFAULT_NOTIFICATION_LIMIT;

    return await this.repository.getNotifications({
      limit,
      unreadOnly: inputs.unreadOnly === true,
      before: inputs.before ?? null,
    });
  }
}
