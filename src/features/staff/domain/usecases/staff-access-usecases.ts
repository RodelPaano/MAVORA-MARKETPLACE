import type { MyStaffAccessEntity } from "../entities/staff-access.entity";
import type { IStaffRepository } from "../repositories/i-staff.repository";

export class GetMyStaffAccessUseCase {
  constructor(private readonly repository: IStaffRepository) {}

  execute(): Promise<MyStaffAccessEntity> {
    return this.repository.getMyStaffAccess();
  }
}
