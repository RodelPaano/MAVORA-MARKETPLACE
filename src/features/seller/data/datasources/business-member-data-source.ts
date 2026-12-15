import { AppRpc, AppTables } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { guardedRpc, requireSupabase } from "@/core/services/supabase-service";
import type { BusinessMember } from "@/features/seller/data/models/business-member.model";

export type { BusinessMember } from "@/features/seller/data/models/business-member.model";
import type { IBusinessMemberDataSource } from "@/features/seller/data/datasources/i-business-member-data-source";

import type {
  BusinessMemberProfileDto,
  BusinessMemberRecordDto,
} from "@/features/seller/data/dto/responses/business_member_record_dto";

function firstProfile(
  profile: BusinessMemberRecordDto["profiles"],
): BusinessMemberProfileDto | null {
  return Array.isArray(profile) ? profile[0] ?? null : profile;
}

/** Supabase operations for business members. */
export class BusinessMemberDataSource implements IBusinessMemberDataSource {
  async fetchMembers(businessId: string): Promise<BusinessMember[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.businessMembers)
        .select("id, profile_id, role, created_at, profiles(full_name, avatar_url)")
        .eq("business_id", businessId)
        .order("created_at", { ascending: true });

      if (error) throw error;

      return ((data ?? []) as BusinessMemberRecordDto[]).map((record) => {
        const profile = firstProfile(record.profiles);
        if (!profile) {
          throw new Error("A business member profile could not be loaded.");
        }

        return {
          id: record.id,
          profileId: record.profile_id,
          role: record.role,
          fullName: profile.full_name,
          avatarUrl: profile.avatar_url,
          createdAt: record.created_at,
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

