import { AppRpc } from "@/core/constants/app-tables";
import { ValidationError, mapError } from "@/core/errors/app-error";
import { guardedRpc } from "@/core/services/supabase-service";
import type {
  CreateStaffInvitationRequestDto,
  GetStaffInvitationsRequestDto,
  GetStaffRolesRequestDto,
  ResendStaffInvitationRequestDto,
  RevokeStaffInvitationRequestDto,
  StaffInvitationTokenRequestDto,
} from "@/features/staff/data/dto/requests/staff-invitation-request.dto";
import type {
  CreatedStaffInvitationResponseDto,
  StaffInvitationPreviewResponseDto,
  StaffInvitationResponseDto,
  StaffRoleResponseDto,
} from "@/features/staff/data/dto/responses/staff-invitation-response.dto";
import type { IStaffInvitationDataSource } from "@/features/staff/data/datasources/i-staff-invitation-data-source";
import type {
  CreatedStaffInvitationModel,
  StaffInvitationModel,
  StaffInvitationPreviewModel,
  StaffRoleModel,
} from "@/features/staff/data/models/staff-invitation.model";

function parseCreatedInvitation(
  data: unknown,
): CreatedStaffInvitationModel {
  const record = data as Partial<CreatedStaffInvitationResponseDto> | null;
  if (!record || typeof record.token !== "string" || typeof record.id !== "string") {
    throw ValidationError("The invitation token was not returned by the server.");
  }
  return {
    id: record.id,
    token: record.token,
    expires_at: record.expires_at ?? "",
  };
}

/** Supabase operations for secure staff invitations. */
export class StaffInvitationDataSource implements IStaffInvitationDataSource {
  async createInvitation(
    request: CreateStaffInvitationRequestDto,
  ): Promise<CreatedStaffInvitationModel> {
    try {
      const { data, error } = await guardedRpc(
        AppRpc.createStaffInvitation,
        request,
      );
      if (error) throw error;
      return parseCreatedInvitation(data);
    } catch (error) {
      throw mapError(error);
    }
  }

  async resendInvitation(inviteId: string): Promise<CreatedStaffInvitationModel> {
    try {
      const request: ResendStaffInvitationRequestDto = { p_invite_id: inviteId };
      const { data, error } = await guardedRpc(
        AppRpc.resendStaffInvitation,
        request,
      );
      if (error) throw error;
      return parseCreatedInvitation(data);
    } catch (error) {
      throw mapError(error);
    }
  }

  async revokeInvitation(inviteId: string): Promise<void> {
    try {
      const request: RevokeStaffInvitationRequestDto = { p_invite_id: inviteId };
      const { error } = await guardedRpc(AppRpc.revokeStaffInvitation, request);
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async acceptInvitation(token: string): Promise<string> {
    try {
      const request: StaffInvitationTokenRequestDto = { p_token: token };
      const { data, error } = await guardedRpc(
        AppRpc.acceptStaffInvitation,
        request,
      );
      if (error) throw error;
      if (typeof data !== "string") {
        throw ValidationError(
          "The invitation could not be accepted. Please try again.",
        );
      }
      return data;
    } catch (error) {
      throw mapError(error);
    }
  }

  async declineInvitation(token: string): Promise<void> {
    try {
      const request: StaffInvitationTokenRequestDto = { p_token: token };
      const { error } = await guardedRpc(
        AppRpc.declineStaffInvitation,
        request,
      );
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchInvitations(businessId: string): Promise<StaffInvitationModel[]> {
    try {
      const request: GetStaffInvitationsRequestDto = { p_business_id: businessId };
      const { data, error } = await guardedRpc(
        AppRpc.getStaffInvitations,
        request,
      );
      if (error) throw error;
      if (!Array.isArray(data)) return [];
      return data as unknown as StaffInvitationResponseDto[];
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchInvitationPreview(
    token: string,
  ): Promise<StaffInvitationPreviewModel> {
    try {
      const request: StaffInvitationTokenRequestDto = { p_token: token };
      const { data, error } = await guardedRpc(
        AppRpc.getStaffInvitationPreview,
        request,
      );
      if (error) throw error;
      if (!data || typeof data !== "object") {
        throw ValidationError("This invite link is invalid.");
      }
      return data as unknown as StaffInvitationPreviewResponseDto;
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchRoles(businessId: string): Promise<StaffRoleModel[]> {
    try {
      const request: GetStaffRolesRequestDto = { p_business_id: businessId };
      const { data, error } = await guardedRpc(AppRpc.getStaffRoles, request);
      if (error) throw error;
      if (!Array.isArray(data)) return [];
      return data as unknown as StaffRoleResponseDto[];
    } catch (error) {
      throw mapError(error);
    }
  }
}
