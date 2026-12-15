import { AppTables } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { requireSupabase } from "@/core/services/supabase-service";
import type { IAuthSellerAccessDataSource } from "@/features/seller/data/datasources/i-auth-seller-access-data-source";

/** Supabase checks for seller workspace access. */
export class AuthSellerAccessDataSource implements IAuthSellerAccessDataSource {
  async hasWorkspaceAccess(profileId: string): Promise<boolean> {
    try {
      const client = requireSupabase();
      const [ownedBusiness, membership] = await Promise.all([
        client
          .from(AppTables.businesses)
          .select("id")
          .eq("owner_id", profileId)
          .limit(1)
          .maybeSingle(),
        client
          .from(AppTables.businessMembers)
          .select("id")
          .eq("profile_id", profileId)
          .limit(1)
          .maybeSingle(),
      ]);

      if (ownedBusiness.error) throw ownedBusiness.error;
      if (membership.error) throw membership.error;
      return Boolean(ownedBusiness.data || membership.data);
    } catch (error) {
      throw mapError(error);
    }
  }
}

const dataSource = new AuthSellerAccessDataSource();

export async function hasSellerWorkspaceAccess(profileId: string): Promise<boolean> {
  return dataSource.hasWorkspaceAccess(profileId);
}

