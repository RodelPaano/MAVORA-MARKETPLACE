export type BusinessMemberProfileDto = {
  full_name: string;
  avatar_url: string | null;
};

export type BusinessMemberRecordDto = {
  id: string;
  profile_id: string;
  role: "owner" | "staff";
  created_at: string;
  profiles: BusinessMemberProfileDto | BusinessMemberProfileDto[] | null;
};
