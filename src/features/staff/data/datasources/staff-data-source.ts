import { AppRpc } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { guardedRpc } from "@/core/services/supabase-service";
import type { MyStaffAccessResponseDto } from "@/features/staff/data/dto/responses/staff-access-dto";
import type { IStaffDataSource } from "@/features/staff/data/datasources/i-staff-data-source";
import type { MyStaffAccessModel } from "@/features/staff/data/models/staff-access.model";

/** Supabase implementation of staff data operations. */
export class StaffDataSource implements IStaffDataSource {
  async fetchMyStaffAccess(): Promise<MyStaffAccessModel> {
    try {
      const { data, error } = await guardedRpc(AppRpc.getMyStaffAccess);
      if (error) throw error;
      if (!data || typeof data !== "object") {
        return { profile_id: "", memberships: [] };
      }
      return data as unknown as MyStaffAccessResponseDto;
    } catch (error) {
      throw mapError(error);
    }
  }
}
