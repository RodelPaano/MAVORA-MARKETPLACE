import { commandBus, queryBus } from "./service_locator";
import { staffUseCases } from "./staff_usecases";
import { GetMyStaffAccessQuery } from "@/features/staff/application/queries/staff.query";
import { GetMyStaffAccessHandler } from "@/features/staff/application/queries/staff.handler";
import {
  AcceptStaffInvitationCommand,
  CreateStaffInvitationCommand,
  DeclineStaffInvitationCommand,
  ResendStaffInvitationCommand,
  RevokeStaffInvitationCommand,
} from "@/features/staff/application/commands/staff-invitation.command";
import {
  AcceptStaffInvitationHandler,
  CreateStaffInvitationHandler,
  DeclineStaffInvitationHandler,
  ResendStaffInvitationHandler,
  RevokeStaffInvitationHandler,
} from "@/features/staff/application/commands/staff-invitation.handler";
import {
  GetStaffInvitationPreviewQuery,
  GetStaffInvitationsQuery,
  GetStaffRolesQuery,
} from "@/features/staff/application/queries/staff-invitation.query";
import {
  GetStaffInvitationPreviewHandler,
  GetStaffInvitationsHandler,
  GetStaffRolesHandler,
} from "@/features/staff/application/queries/staff-invitation.handler";

export function setupStaffApplication(): void {
  if (queryBus.has(GetMyStaffAccessQuery)) return;

  queryBus.register(
    GetMyStaffAccessQuery,
    new GetMyStaffAccessHandler(staffUseCases.getMyStaffAccess),
  );
  queryBus.register(
    GetStaffInvitationsQuery,
    new GetStaffInvitationsHandler(staffUseCases.fetchInvitations),
  );
  queryBus.register(
    GetStaffInvitationPreviewQuery,
    new GetStaffInvitationPreviewHandler(staffUseCases.fetchInvitationPreview),
  );
  queryBus.register(
    GetStaffRolesQuery,
    new GetStaffRolesHandler(staffUseCases.fetchRoles),
  );

  commandBus.register(
    CreateStaffInvitationCommand,
    new CreateStaffInvitationHandler(staffUseCases.createInvitation),
  );
  commandBus.register(
    ResendStaffInvitationCommand,
    new ResendStaffInvitationHandler(staffUseCases.resendInvitation),
  );
  commandBus.register(
    RevokeStaffInvitationCommand,
    new RevokeStaffInvitationHandler(staffUseCases.revokeInvitation),
  );
  commandBus.register(
    AcceptStaffInvitationCommand,
    new AcceptStaffInvitationHandler(staffUseCases.acceptInvitation),
  );
  commandBus.register(
    DeclineStaffInvitationCommand,
    new DeclineStaffInvitationHandler(staffUseCases.declineInvitation),
  );
}
