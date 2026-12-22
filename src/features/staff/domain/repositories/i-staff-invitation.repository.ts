import type {
  CreatedStaffInvitationEntity,
  StaffInvitationEntity,
  StaffInvitationPreviewEntity,
  StaffRoleEntity,
} from "../entities/staff-invite.entity";
import type { CreateStaffInvitationInput } from "../inputs/staff-invitation.inputs";

export interface IStaffInvitationRepository {
  createInvitation(
    input: CreateStaffInvitationInput,
  ): Promise<CreatedStaffInvitationEntity>;
  resendInvitation(inviteId: string): Promise<CreatedStaffInvitationEntity>;
  revokeInvitation(inviteId: string): Promise<void>;
  acceptInvitation(token: string): Promise<string>;
  declineInvitation(token: string): Promise<void>;
  fetchInvitations(businessId: string): Promise<StaffInvitationEntity[]>;
  fetchInvitationPreview(token: string): Promise<StaffInvitationPreviewEntity>;
  fetchRoles(businessId: string): Promise<StaffRoleEntity[]>;
}
