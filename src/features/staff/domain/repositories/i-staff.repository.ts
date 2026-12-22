import type { MyStaffAccessEntity } from "../entities/staff-access.entity";

export interface IStaffRepository {
  getMyStaffAccess(): Promise<MyStaffAccessEntity>;
}
