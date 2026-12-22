import type { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import type {
  StaffInvitationEntity,
  StaffInvitationPreviewEntity,
  StaffRoleEntity,
} from "@/features/staff/domain/entities/staff-invite.entity";
import type {
  FetchStaffInvitationPreviewUseCase,
  FetchStaffInvitationsUseCase,
  FetchStaffRolesUseCase,
} from "@/features/staff/domain/usecases/staff-invitation-usecases";
import type {
  GetStaffInvitationPreviewQuery,
  GetStaffInvitationsQuery,
  GetStaffRolesQuery,
} from "./staff-invitation.query";

export class GetStaffInvitationsHandler
  implements IQueryHandler<GetStaffInvitationsQuery, StaffInvitationEntity[]>
{
  constructor(private readonly useCase: FetchStaffInvitationsUseCase) {}

  handle(query: GetStaffInvitationsQuery) {
    return this.useCase.execute(query.businessId);
  }
}

export class GetStaffInvitationPreviewHandler
  implements
    IQueryHandler<GetStaffInvitationPreviewQuery, StaffInvitationPreviewEntity>
{
  constructor(private readonly useCase: FetchStaffInvitationPreviewUseCase) {}

  handle(query: GetStaffInvitationPreviewQuery) {
    return this.useCase.execute(query.token);
  }
}

export class GetStaffRolesHandler
  implements IQueryHandler<GetStaffRolesQuery, StaffRoleEntity[]>
{
  constructor(private readonly useCase: FetchStaffRolesUseCase) {}

  handle(query: GetStaffRolesQuery) {
    return this.useCase.execute(query.businessId);
  }
}
