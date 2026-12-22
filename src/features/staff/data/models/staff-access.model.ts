import type {
  StaffStatus,
  StaffType,
} from "@/features/staff/domain/enums/staff.enums";

export type StaffBranchAccessModel = {
  branch_id: string;
  branch_name: string;
  branch_status: string;
  role_id: string | null;
  role_key: string | null;
  role_name: string | null;
  permissions: string[] | null;
};

export type StaffMembershipModel = {
  business_id: string;
  business_name: string;
  business_code: string | null;
  member_id: string | null;
  is_owner: boolean;
  staff_type: StaffType;
  display_name: string | null;
  role_id: string | null;
  role_key: string | null;
  role_name: string | null;
  status: StaffStatus;
  branches: StaffBranchAccessModel[] | null;
  permissions: string[] | null;
};

export type MyStaffAccessModel = {
  profile_id: string;
  memberships: StaffMembershipModel[] | null;
};
