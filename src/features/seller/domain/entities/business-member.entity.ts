export type BusinessMemberEntity = {
  id: string;
  profileId: string;
  role: "owner" | "staff";
  fullName: string;
  avatarUrl: string | null;
  createdAt: string;
};
