import type {
  StaffBranchAccessResponseDto,
  StaffMembershipResponseDto,
} from "@/features/staff/data/dto/responses/staff-access-dto";
import type {
  MyStaffAccessEntity,
  StaffBranchAccessEntity,
  StaffMembershipEntity,
} from "@/features/staff/domain/entities/staff-access.entity";

function mapBranch(
  dto: StaffBranchAccessResponseDto,
): StaffBranchAccessEntity {
  return {
    branchId: dto.branch_id,
    branchName: dto.branch_name,
    branchStatus: dto.branch_status,
    roleId: dto.role_id ?? null,
    roleKey: dto.role_key ?? null,
    roleName: dto.role_name ?? null,
    permissions: [...(dto.permissions ?? [])],
  };
}

function mapMembership(dto: StaffMembershipResponseDto): StaffMembershipEntity {
  return {
    businessId: dto.business_id,
    businessName: dto.business_name,
    businessCode: dto.business_code ?? null,
    memberId: dto.member_id ?? null,
    isOwner: Boolean(dto.is_owner),
    staffType: dto.staff_type,
    displayName: dto.display_name ?? null,
    roleId: dto.role_id ?? null,
    roleKey: dto.role_key ?? null,
    roleName: dto.role_name ?? null,
    status: dto.status,
    branches: (dto.branches ?? []).map(mapBranch),
    permissions: [...(dto.permissions ?? [])],
  };
}

export function mapMyStaffAccessModelToEntity(model: {
  profile_id: string;
  memberships: StaffMembershipResponseDto[] | null;
}): MyStaffAccessEntity {
  return {
    profileId: model.profile_id,
    memberships: (model.memberships ?? []).map(mapMembership),
  };
}
