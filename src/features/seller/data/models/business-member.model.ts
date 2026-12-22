export type BusinessMemberBranchModel = {
  id: string;
  name: string;
};

export type BusinessMemberModel = {
  id: string;
  profileId: string | null;
  role: "owner" | "staff";
  staffType: "personal" | "pos";
  status: "pending" | "active" | "suspended" | "deactivated" | "removed";
  fullName: string;
  avatarUrl: string | null;
  createdAt: string;
  branches: BusinessMemberBranchModel[];
};

export type BusinessMember = BusinessMemberModel;
