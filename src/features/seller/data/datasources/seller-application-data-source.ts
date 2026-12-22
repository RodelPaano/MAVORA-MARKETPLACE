import { AppTables } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { requireSupabase } from "@/core/services/supabase-service";
import type { SellerApplicationRowDto as RawApplicationRow } from "@/features/seller/data/dto/responses/seller-application-dto";
import type {
  SellerApplication,
  SellerApplicationModel,
} from "@/features/seller/data/models/seller-application.model";
import type { SellerApplicationInput } from "@/features/seller/domain/inputs/seller-application.inputs";

export type { SellerApplication } from "@/features/seller/data/models/seller-application.model";
export type { SellerApplicationInput } from "@/features/seller/domain/inputs/seller-application.inputs";
import type { ISellerApplicationDataSource } from "@/features/seller/data/datasources/i-seller-application-data-source";

export type SellerApplicationModelAlias = SellerApplicationModel;

const APPLICATION_SELECT =
  "id, business_name, business_type, description, contact_number, status, admin_notes, created_at";

function mapApplication(row: RawApplicationRow): SellerApplicationModel {
  return {
    id: row.id,
    businessName: row.business_name,
    businessType: row.business_type,
    description: row.description,
    contactNumber: row.contact_number,
    status:
      row.status === "approved" || row.status === "rejected" ? row.status : "pending",
    adminNotes: row.admin_notes,
    createdAt: row.created_at,
  };
}

/** Supabase operations for a seller's own applications. */
export class SellerApplicationDataSource implements ISellerApplicationDataSource {
  async fetchMine(): Promise<SellerApplicationModel[]> {
    try {
      const client = requireSupabase();
      const { data: userData, error: userError } = await client.auth.getUser();
      if (userError) throw userError;
      const userId = userData.user?.id;
      if (!userId) return [];
      const { data, error } = await client
        .from(AppTables.sellerApplications)
        .select(APPLICATION_SELECT)
        .eq("profile_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return ((data ?? []) as RawApplicationRow[]).map(mapApplication);
    } catch (error) {
      throw mapError(error);
    }
  }

  async submit(profileId: string, input: SellerApplicationInput): Promise<void> {
    try {
      const { error } = await requireSupabase()
        .from(AppTables.sellerApplications)
        .insert({
          profile_id: profileId,
          business_name: input.businessName,
          business_type: input.businessType,
          description: input.description,
          contact_number: input.contactNumber,
          status: "pending",
        });
      if (error) {
        if ((error as { code?: string }).code === "23505") {
          throw new Error("You already have a pending application.");
        }
        throw error;
      }
    } catch (error) {
      throw mapError(error);
    }
  }
}

const dataSource = new SellerApplicationDataSource();

export async function fetchMySellerApplications(): Promise<SellerApplication[]> {
  return dataSource.fetchMine();
}

export async function submitSellerApplication(
  profileId: string,
  input: SellerApplicationInput,
): Promise<void> {
  const businessName = input.businessName.trim();
  if (businessName.length < 2) throw new Error("Enter your business name.");
  if (businessName.length > 120) throw new Error("Keep the business name under 120 characters.");
  const businessType = input.businessType?.trim();
  if (!businessType) throw new Error("Enter your business type.");

  await dataSource.submit(profileId, {
    businessName,
    businessType,
    description: input.description?.trim() || null,
    contactNumber: input.contactNumber?.trim() || null,
  });
}

