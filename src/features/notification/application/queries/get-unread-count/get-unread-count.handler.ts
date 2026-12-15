import { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import { GetUnreadCountUseCase } from "@/features/notification/domain/usecases/queries/get-unread-count.use-case";
import { GetUnreadCountQuery } from "./get-unread-count.query";

export class GetUnreadCountHandler implements IQueryHandler<
  GetUnreadCountQuery,
  number
> {
  constructor(private readonly getUnreadCountUseCase: GetUnreadCountUseCase) {}

  async handle(_query: GetUnreadCountQuery): Promise<number> {
    return await this.getUnreadCountUseCase.execute();
  }
}
