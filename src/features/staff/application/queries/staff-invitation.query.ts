import type { IQuery } from "@/core/cqrs/query/i_query";
import type {
  StaffInvitationEntity,
  StaffInvitationPreviewEntity,
  StaffRoleEntity,
} from "@/features/staff/domain/entities/staff-invite.entity";

export class GetStaffInvitationsQuery
  implements IQuery<StaffInvitationEntity[]>
{
  readonly __resultType?: StaffInvitationEntity[];
  constructor(readonly businessId: string) {}
}

export class GetStaffInvitationPreviewQuery
  implements IQuery<StaffInvitationPreviewEntity>
{
  readonly __resultType?: StaffInvitationPreviewEntity;
  constructor(readonly token: string) {}
}

export class GetStaffRolesQuery implements IQuery<StaffRoleEntity[]> {
  readonly __resultType?: StaffRoleEntity[];
  constructor(readonly businessId: string) {}
}
