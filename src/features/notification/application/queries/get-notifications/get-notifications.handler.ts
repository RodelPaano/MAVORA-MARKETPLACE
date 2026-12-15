import { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import { GetNotificationsUseCase } from "@/features/notification/domain/usecases/queries/get-notifications.use-case";
import { GetNotificationsQuery } from "./get-notifications.query";
import { NotificationEntity } from "@/features/notification/domain/entities/notification.entity";

export class GetNotificationsHandler implements IQueryHandler<
  GetNotificationsQuery,
  NotificationEntity[]
> {
  constructor(private readonly getNotificationsUseCase: GetNotificationsUseCase) {}

  async handle(query: GetNotificationsQuery): Promise<NotificationEntity[]> {
    return await this.getNotificationsUseCase.execute(query.query);
  }
}