import type { IQuery } from "@/core/cqrs/query/i_query";
import type { MyStaffAccessEntity } from "@/features/staff/domain/entities/staff-access.entity";

export class GetMyStaffAccessQuery implements IQuery<MyStaffAccessEntity> {
  readonly __resultType?: MyStaffAccessEntity;
}
