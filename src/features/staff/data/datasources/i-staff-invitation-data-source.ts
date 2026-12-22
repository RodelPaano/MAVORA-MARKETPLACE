import type { CreateStaffInvitationRequestDto } from "@/features/staff/data/dto/requests/staff-invitation-request.dto";
import type {
  CreatedStaffInvitationModel,
  StaffInvitationModel,
  StaffInvitationPreviewModel,
  StaffRoleModel,
} from "@/features/staff/data/models/staff-invitation.model";

export interface IStaffInvitationDataSource {
  createInvitation(
    request: CreateStaffInvitationRequestDto,
  ): Promise<CreatedStaffInvitationModel>;
  resendInvitation(inviteId: string): Promise<CreatedStaffInvitationModel>;
  revokeInvitation(inviteId: string): Promise<void>;
  acceptInvitation(token: string): Promise<string>;
  declineInvitation(token: string): Promise<void>;
  fetchInvitations(businessId: string): Promise<StaffInvitationModel[]>;
  fetchInvitationPreview(token: string): Promise<StaffInvitationPreviewModel>;
  fetchRoles(businessId: string): Promise<StaffRoleModel[]>;
}
