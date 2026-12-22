import type {
  StaffStatus,
  StaffType,
} from "../enums/staff.enums";

export type StaffBranchAccessEntity = {
  branchId: string;
  branchName: string;
  branchStatus: string;
  roleId: string | null;
  roleKey: string | null;
  roleName: string | null;
  permissions: string[];
};

export type StaffMembershipEntity = {
  businessId: string;
  businessName: string;
  businessCode: string | null;
  memberId: string | null;
  isOwner: boolean;
  staffType: StaffType;
  displayName: string | null;
  roleId: string | null;
  roleKey: string | null;
  roleName: string | null;
  status: StaffStatus;
  branches: StaffBranchAccessEntity[];
  permissions: string[];
};

export type MyStaffAccessEntity = {
  profileId: string;
  memberships: StaffMembershipEntity[];
};
