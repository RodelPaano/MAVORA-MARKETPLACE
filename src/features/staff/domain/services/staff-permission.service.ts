import type {
  MyStaffAccessEntity,
  StaffMembershipEntity,
} from "../entities/staff-access.entity";

/**
 * Client-side guards only. The database RPCs and RLS policies are the
 * source of truth for staff permissions.
 */
export function findMembershipForBusiness(
  access: MyStaffAccessEntity | null | undefined,
  businessId: string,
): StaffMembershipEntity | null {
  if (!access || !businessId) return null;
  return (
    access.memberships.find((membership) => membership.businessId === businessId) ??
    null
  );
}

export function hasStaffPermission(
  access: MyStaffAccessEntity | null | undefined,
  businessId: string,
  permission: string,
  branchId?: string | null,
): boolean {
  const membership = findMembershipForBusiness(access, businessId);
  if (!membership || membership.status !== "active") return false;
  if (membership.isOwner) return true;

  if (branchId) {
    const branch = membership.branches.find(
      (candidate) => candidate.branchId === branchId,
    );
    return Boolean(branch && branch.permissions.includes(permission));
  }

  return membership.permissions.includes(permission);
}

export function canAccessStaffBranch(
  access: MyStaffAccessEntity | null | undefined,
  businessId: string,
  branchId: string,
): boolean {
  const membership = findMembershipForBusiness(access, businessId);
  if (!membership || membership.status !== "active") return false;
  if (membership.isOwner) return true;
  return membership.branches.some((branch) => branch.branchId === branchId);
}
