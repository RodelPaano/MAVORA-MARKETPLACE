import type { IStaffInvitationDataSource } from "@/features/staff/data/datasources/i-staff-invitation-data-source";
import {
  mapCreatedStaffInvitationModelToEntity,
  mapStaffInvitationModelToEntity,
  mapStaffInvitationPreviewModelToEntity,
  mapStaffRoleModelToEntity,
} from "@/features/staff/data/mappers/staff-invitation.mapper";
import type {
  CreatedStaffInvitationEntity,
  StaffInvitationEntity,
  StaffInvitationPreviewEntity,
  StaffRoleEntity,
} from "@/features/staff/domain/entities/staff-invite.entity";
import type { CreateStaffInvitationInput } from "@/features/staff/domain/inputs/staff-invitation.inputs";
import type { IStaffInvitationRepository } from "@/features/staff/domain/repositories/i-staff-invitation.repository";

export class StaffInvitationRepositoryImpl implements IStaffInvitationRepository {
  constructor(private readonly dataSource: IStaffInvitationDataSource) {}

  async createInvitation(
    input: CreateStaffInvitationInput,
  ): Promise<CreatedStaffInvitationEntity> {
    const model = await this.dataSource.createInvitation({
      p_business_id: input.businessId,
      p_invitee_name: input.inviteeName,
      p_email: input.email,
      p_phone: input.phone ?? null,
      p_role_id: input.roleId,
      p_branch_ids: input.branchIds,
      p_message: input.message ?? null,
    });
    return mapCreatedStaffInvitationModelToEntity(model);
  }

  async resendInvitation(
    inviteId: string,
  ): Promise<CreatedStaffInvitationEntity> {
    return mapCreatedStaffInvitationModelToEntity(
      await this.dataSource.resendInvitation(inviteId),
    );
  }

  revokeInvitation(inviteId: string): Promise<void> {
    return this.dataSource.revokeInvitation(inviteId);
  }

  acceptInvitation(token: string): Promise<string> {
    return this.dataSource.acceptInvitation(token);
  }

  declineInvitation(token: string): Promise<void> {
    return this.dataSource.declineInvitation(token);
  }

  async fetchInvitations(businessId: string): Promise<StaffInvitationEntity[]> {
    return (await this.dataSource.fetchInvitations(businessId)).map(
      mapStaffInvitationModelToEntity,
    );
  }

  async fetchInvitationPreview(
    token: string,
  ): Promise<StaffInvitationPreviewEntity> {
    return mapStaffInvitationPreviewModelToEntity(
      await this.dataSource.fetchInvitationPreview(token),
    );
  }

  async fetchRoles(businessId: string): Promise<StaffRoleEntity[]> {
    return (await this.dataSource.fetchRoles(businessId)).map(
      mapStaffRoleModelToEntity,
    );
  }
}
