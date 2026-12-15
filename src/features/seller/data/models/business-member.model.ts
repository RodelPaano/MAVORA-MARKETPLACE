export type BusinessMemberModel = {
  id: string;
  profileId: string;
  role: "owner" | "staff";
  fullName: string;
  avatarUrl: string | null;
  createdAt: string;
};

export type BusinessMember = BusinessMemberModel;
