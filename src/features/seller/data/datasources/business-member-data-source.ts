import { AppRpc, AppTables } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { guardedRpc, requireSupabase } from "@/core/services/supabase-service";
import type { BusinessMember } from "@/features/seller/data/models/business-member.model";

export type { BusinessMember } from "@/features/seller/data/models/business-member.model";
import type { IBusinessMemberDataSource } from "@/features/seller/data/datasources/i-business-member-data-source";

import type {
  BusinessMemberBranchRecordDto,
  BusinessMemberProfileDto,
  BusinessMemberRecordDto,
} from "@/features/seller/data/dto/responses/business_member_record_dto";

function firstProfile(
  profile: BusinessMemberRecordDto["profiles"],
): BusinessMemberProfileDto | null {
  return Array.isArray(profile) ? profile[0] ?? null : profile;
}

function firstBranch(
  branch: BusinessMemberBranchRecordDto["branches"],
): { branch_name: string } | null {
  return Array.isArray(branch) ? branch[0] ?? null : branch;
}

/** Supabase operations for business members. */
export class BusinessMemberDataSource implements IBusinessMemberDataSource {
  async fetchMembers(businessId: string): Promise<BusinessMember[]> {
    try {
      const client = requireSupabase();
      const [membersResult, branchesResult] = await Promise.all([
        client
          .from(AppTables.businessMembers)
          .select(
            "id, profile_id, role, staff_type, display_name, status, created_at, profiles(full_name, avatar_url)",
          )
          .eq("business_id", businessId)
          .order("created_at", { ascending: true }),
        client
          .from(AppTables.staffBranches)
          .select("business_member_id, branch_id, branches(branch_name)")
          .eq("business_id", businessId),
      ]);

      if (membersResult.error) throw membersResult.error;
      if (branchesResult.error) throw branchesResult.error;

      const branchesByMember = new Map<string, { id: string; name: string }[]>();
      for (const row of (branchesResult.data ?? []) as BusinessMemberBranchRecordDto[]) {
        const branch = firstBranch(row.branches);
        if (!branch) continue;
        const list = branchesByMember.get(row.business_member_id) ?? [];
        list.push({ id: row.branch_id, name: branch.branch_name });
        branchesByMember.set(row.business_member_id, list);
      }

      return ((membersResult.data ?? []) as BusinessMemberRecordDto[]).map((record) => {
        const profile = firstProfile(record.profiles);
        const displayName =
          record.display_name?.trim() ||
          profile?.full_name?.trim() ||
          (record.staff_type === "pos" ? "POS staff" : "Staff");

        return {
          id: record.id,
          profileId: record.profile_id ?? null,
          role: record.role,
          staffType: record.staff_type ?? "personal",
          status: record.status ?? "active",
          fullName: displayName,
          avatarUrl: profile?.avatar_url ?? null,
          createdAt: record.created_at,
          branches: branchesByMember.get(record.id) ?? [],
        };
      });
    } catch (error) {
      throw mapError(error);
    }
  }

  async addByEmail(
    businessId: string,
    email: string,
    role: "owner" | "staff",
  ): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.addBusinessMemberByEmail, {
        p_business_id: businessId,
        p_email: email.trim(),
        p_role: role,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async removeMember(businessId: string, profileId: string): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.removeBusinessMember, {
        p_business_id: businessId,
        p_profile_id: profileId,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }
}

const dataSource = new BusinessMemberDataSource();

export async function fetchBusinessMembers(
  businessId: string,
): Promise<BusinessMember[]> {
  return dataSource.fetchMembers(businessId);
}

export async function addBusinessMemberByEmail(
  businessId: string,
  email: string,
  role: "owner" | "staff",
): Promise<void> {
  await dataSource.addByEmail(businessId, email, role);
}

export async function removeBusinessMember(
  businessId: string,
  profileId: string,
): Promise<void> {
  await dataSource.removeMember(businessId, profileId);
}
