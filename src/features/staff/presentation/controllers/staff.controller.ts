import { commandDispatcher, queryDispatcher } from "@/core/di/service_locator";
import {
  AcceptStaffInvitationCommand,
  CreateStaffInvitationCommand,
  DeclineStaffInvitationCommand,
  ResendStaffInvitationCommand,
  RevokeStaffInvitationCommand,
} from "@/features/staff/application/commands/staff-invitation.command";
import {
  GetStaffInvitationPreviewQuery,
  GetStaffInvitationsQuery,
  GetStaffRolesQuery,
} from "@/features/staff/application/queries/staff-invitation.query";
import { GetMyStaffAccessQuery } from "@/features/staff/application/queries/staff.query";
import type {
  CreatedStaffInvitationEntity,
  StaffInvitationEntity,
  StaffInvitationPreviewEntity,
  StaffRoleEntity,
} from "@/features/staff/domain/entities/staff-invite.entity";
import type { MyStaffAccessEntity } from "@/features/staff/domain/entities/staff-access.entity";
import type {
  AcceptStaffInvitationInput,
  CreateStaffInvitationInput,
  DeclineStaffInvitationInput,
  ResendStaffInvitationInput,
  RevokeStaffInvitationInput,
} from "@/features/staff/domain/inputs/staff-invitation.inputs";

export type {
  MyStaffAccessEntity,
  StaffBranchAccessEntity,
  StaffMembershipEntity,
} from "@/features/staff/domain/entities/staff-access.entity";
export type {
  CreatedStaffInvitationEntity,
  StaffInvitationEntity as StaffInvitation,
  StaffInvitationPreviewEntity as StaffInvitationPreview,
  StaffRoleEntity as StaffRole,
} from "@/features/staff/domain/entities/staff-invite.entity";
export type {
  AcceptStaffInvitationInput,
  CreateStaffInvitationInput,
  DeclineStaffInvitationInput,
  ResendStaffInvitationInput,
  RevokeStaffInvitationInput,
} from "@/features/staff/domain/inputs/staff-invitation.inputs";
export {
  canAccessStaffBranch,
  findMembershipForBusiness,
  hasStaffPermission,
} from "@/features/staff/domain/services/staff-permission.service";
export {
  StaffPermissions,
  type StaffInviteStatus,
  type StaffPermission,
  type StaffStatus,
  type StaffSystemRoleKey,
  type StaffType,
} from "@/features/staff/domain/enums/staff.enums";

/** Runs the current user's staff access query through the existing QueryBus. */
export function getMyStaffAccess(): Promise<MyStaffAccessEntity> {
  return queryDispatcher.execute(new GetMyStaffAccessQuery());
}

/** Creates a secure invitation and returns its one-time raw token. */
export function createStaffInvitation(
  input: CreateStaffInvitationInput,
): Promise<CreatedStaffInvitationEntity> {
  return commandDispatcher.execute(new CreateStaffInvitationCommand(input));
}

/** Rotates the token and expires-at time for an active or expired invite. */
export function resendStaffInvitation(
  input: ResendStaffInvitationInput,
): Promise<CreatedStaffInvitationEntity> {
  return commandDispatcher.execute(new ResendStaffInvitationCommand(input));
}

export function revokeStaffInvitation(
  input: RevokeStaffInvitationInput,
): Promise<void> {
  return commandDispatcher.execute(new RevokeStaffInvitationCommand(input));
}

export function acceptStaffInvitation(
  input: AcceptStaffInvitationInput,
): Promise<string> {
  return commandDispatcher.execute(new AcceptStaffInvitationCommand(input));
}

export function declineStaffInvitation(
  input: DeclineStaffInvitationInput,
): Promise<void> {
  return commandDispatcher.execute(new DeclineStaffInvitationCommand(input));
}

export function fetchStaffInvitations(
  businessId: string,
): Promise<StaffInvitationEntity[]> {
  return queryDispatcher.execute(new GetStaffInvitationsQuery(businessId));
}

export function fetchStaffInvitationPreview(
  token: string,
): Promise<StaffInvitationPreviewEntity> {
  return queryDispatcher.execute(new GetStaffInvitationPreviewQuery(token));
}

export function fetchStaffRoles(businessId: string): Promise<StaffRoleEntity[]> {
  return queryDispatcher.execute(new GetStaffRolesQuery(businessId));
}
