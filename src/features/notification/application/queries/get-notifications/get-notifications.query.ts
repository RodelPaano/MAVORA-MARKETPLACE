import { IQuery } from "@/core/cqrs/query/i_query";
import type { GetNotificationsInputs } from "@/features/notification/domain/inputs/notifications.inputs";
import { NotificationEntity } from "@/features/notification/domain/entities/notification.entity";

export class GetNotificationsQuery implements IQuery<NotificationEntity[]> {
  readonly __resultType!: NotificationEntity[];

  constructor(public readonly query: GetNotificationsInputs) {}
}
