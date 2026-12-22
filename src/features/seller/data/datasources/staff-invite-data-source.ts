import { AppRpc, AppTables } from "@/core/constants/app-tables";
import { ValidationError, mapError } from "@/core/errors/app-error";
import { guardedRpc, requireSupabase } from "@/core/services/supabase-service";
import type { IStaffInviteDataSource } from "@/features/seller/data/datasources/i-staff-invite-data-source";
import type {
  CreatedStaffInviteDto,
  StaffInviteBranchDto,
  StaffInvitePreviewDto,
  StaffInviteRecordDto,
} from "@/features/seller/data/dto/responses/staff_invite_dto";
import type {
  CreatedStaffInviteModel,
  StaffInviteModel,
  StaffInvitePreviewModel,
  StaffInviteStatus,
} from "@/features/seller/data/models/staff-invite.model";

function firstBranch(
  branch: StaffInviteBranchDto | StaffInviteBranchDto[] | null,
): StaffInviteBranchDto | null {
  return Array.isArray(branch) ? branch[0] ?? null : branch;
}

function normalizeStatus(
  status: "pending" | "accepted" | "revoked",
  expiresAt: string,
): StaffInviteStatus {
  if (status === "pending" && new Date(expiresAt).getTime() <= Date.now()) {
    return "expired";
  }
  return status;
}

/** Supabase operations for staff invites. */
export class StaffInviteDataSource implements IStaffInviteDataSource {
  async fetchInvites(businessId: string): Promise<StaffInviteModel[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.staffInvites)
        .select(
          "id, business_id, branch_id, invited_name, email, role, code, status, expires_at, created_at, branches(branch_name)",
        )
        .eq("business_id", businessId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      return ((data ?? []) as StaffInviteRecordDto[]).map((record) => ({
        id: record.id,
        businessId: record.business_id,
        branchId: record.branch_id,
        branchName: firstBranch(record.branches)?.branch_name ?? null,
        invitedName: record.invited_name,
        email: record.email,
        role: record.role,
        code: record.code,
        status: normalizeStatus(record.status, record.expires_at),
        expiresAt: record.expires_at,
        createdAt: record.created_at,
      }));
    } catch (error) {
      throw mapError(error);
    }
  }

  async createInvite(
    businessId: string,
    branchId: string | null,
    name: string,
    email: string | null,
    role: "owner" | "staff",
  ): Promise<CreatedStaffInviteModel> {
    try {
      const { data, error } = await guardedRpc(AppRpc.createStaffInvite, {
        p_business_id: businessId,
        p_branch_id: branchId,
        p_name: name,
        p_email: email,
        p_role: role,
      });
      if (error) throw error;

      const record = data as CreatedStaffInviteDto | null;
      if (!record || typeof record.code !== "string") {
        throw ValidationError("The invite code was not returned by the server.");
      }

      return {
        id: record.id,
        code: record.code,
        expiresAt: record.expires_at,
      };
    } catch (error) {
      throw mapError(error);
    }
  }

  async revokeInvite(inviteId: string): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.revokeStaffInvite, {
        p_invite_id: inviteId,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchPreview(code: string): Promise<StaffInvitePreviewModel> {
    try {
      const { data, error } = await guardedRpc(AppRpc.getStaffInvitePreview, {
        p_code: code,
      });
      if (error) throw error;

      const record = data as StaffInvitePreviewDto | null;
      if (!record) {
        throw ValidationError("This invite link is invalid.");
      }

      return {
        businessName: record.business_name,
        branchName: record.branch_name,
        role: record.role,
        invitedName: record.invited_name,
        emailRequired: record.email_required,
        emailHint: record.email_hint,
        status: record.status,
        expiresAt: record.expires_at,
      };
    } catch (error) {
      throw mapError(error);
    }
  }

  async acceptInvite(code: string): Promise<string> {
    try {
      const { data, error } = await guardedRpc(AppRpc.acceptStaffInvite, {
        p_code: code,
      });
      if (error) throw error;

      if (typeof data !== "string") {
        throw ValidationError("The invite could not be accepted. Please try again.");
      }

      return data;
    } catch (error) {
      throw mapError(error);
    }
  }
}
