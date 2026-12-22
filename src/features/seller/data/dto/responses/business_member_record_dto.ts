export type BusinessMemberProfileDto = {
  full_name: string | null;
  avatar_url: string | null;
};

export type BusinessMemberRecordDto = {
  id: string;
  profile_id: string | null;
  role: "owner" | "staff";
  staff_type: "personal" | "pos";
  display_name: string | null;
  status: "pending" | "active" | "suspended" | "deactivated" | "removed";
  created_at: string;
  profiles: BusinessMemberProfileDto | BusinessMemberProfileDto[] | null;
};

export type BusinessMemberBranchRecordDto = {
  business_member_id: string;
  branch_id: string;
  branches:
    | { branch_name: string }
    | { branch_name: string }[]
    | null;
};
