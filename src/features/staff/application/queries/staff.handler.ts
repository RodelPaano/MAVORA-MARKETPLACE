import type { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import type { MyStaffAccessEntity } from "@/features/staff/domain/entities/staff-access.entity";
import type { GetMyStaffAccessUseCase } from "@/features/staff/domain/usecases/staff-access-usecases";
import type { GetMyStaffAccessQuery } from "./staff.query";

export class GetMyStaffAccessHandler
  implements IQueryHandler<GetMyStaffAccessQuery, MyStaffAccessEntity>
{
  constructor(private readonly useCase: GetMyStaffAccessUseCase) {}

  handle(_query: GetMyStaffAccessQuery): Promise<MyStaffAccessEntity> {
    return this.useCase.execute();
  }
}
