import type { MyStaffAccessModel } from "@/features/staff/data/models/staff-access.model";

export interface IStaffDataSource {
  fetchMyStaffAccess(): Promise<MyStaffAccessModel>;
}
