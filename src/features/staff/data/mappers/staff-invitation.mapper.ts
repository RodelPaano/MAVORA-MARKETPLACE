import type {
  CreatedStaffInvitationModel,
  StaffInvitationModel,
  StaffInvitationPreviewModel,
  StaffRoleModel,
} from "@/features/staff/data/models/staff-invitation.model";
import type {
  CreatedStaffInvitationEntity,
  StaffInvitationEntity,
  StaffInvitationPreviewEntity,
  StaffRoleEntity,
} from "@/features/staff/domain/entities/staff-invite.entity";

export function mapStaffInvitationModelToEntity(
  model: StaffInvitationModel,
): StaffInvitationEntity {
  return {
    id: model.id,
    businessId: model.business_id,
    invitedName: model.invited_name,
    email: model.email ?? null,
    phone: model.phone ?? null,
    message: model.message ?? null,
    roleId: model.role_id ?? null,
    roleName: model.role_name ?? null,
    roleKey: model.role_key ?? null,
    status: model.status,
    expiresAt: model.expires_at,
    createdAt: model.created_at,
    acceptedAt: model.accepted_at ?? null,
    declinedAt: model.declined_at ?? null,
    revokedAt: model.revoked_at ?? null,
    resendCount: Number(model.resend_count ?? 0),
    lastSentAt: model.last_sent_at ?? null,
    branches: (model.branches ?? []).map((branch) => ({
      branchId: branch.branch_id,
      branchName: branch.branch_name,
      roleId: branch.role_id ?? null,
      roleName: branch.role_name ?? null,
    })),
  };
}

export function mapCreatedStaffInvitationModelToEntity(
  model: CreatedStaffInvitationModel,
): CreatedStaffInvitationEntity {
  return {
    id: model.id,
    token: model.token,
    expiresAt: model.expires_at,
  };
}

export function mapStaffInvitationPreviewModelToEntity(
  model: StaffInvitationPreviewModel,
): StaffInvitationPreviewEntity {
  return {
    businessName: model.business_name,
    invitedName: model.invited_name,
    roleName: model.role_name,
    emailRequired: Boolean(model.email_required),
    emailHint: model.email_hint ?? null,
    message: model.message ?? null,
    status: model.status,
    expiresAt: model.expires_at,
    branches: (model.branches ?? []).map((branch) => ({
      branchId: branch.branch_id,
      branchName: branch.branch_name,
    })),
  };
}

export function mapStaffRoleModelToEntity(model: StaffRoleModel): StaffRoleEntity {
  return {
    id: model.id,
    systemKey: model.system_key ?? null,
    name: model.name,
    description: model.description ?? null,
    isSystemRole: Boolean(model.is_system_role),
    permissions: [...(model.permissions ?? [])],
  };
}
