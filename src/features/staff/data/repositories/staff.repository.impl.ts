import type { IStaffDataSource } from "@/features/staff/data/datasources/i-staff-data-source";
import { mapMyStaffAccessModelToEntity } from "@/features/staff/data/mappers/staff-access.mapper";
import type { MyStaffAccessEntity } from "@/features/staff/domain/entities/staff-access.entity";
import type { IStaffRepository } from "@/features/staff/domain/repositories/i-staff.repository";

export class StaffRepositoryImpl implements IStaffRepository {
  constructor(private readonly dataSource: IStaffDataSource) {}

  async getMyStaffAccess(): Promise<MyStaffAccessEntity> {
    return mapMyStaffAccessModelToEntity(
      await this.dataSource.fetchMyStaffAccess(),
    );
  }
}
