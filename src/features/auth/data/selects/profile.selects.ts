// ✅ Single source of truth — all select constants
export const PROFILE_FULL_SELECT = [
  "id",
  "role",
  "full_name",
  "phone_number",
  "avatar_url",
  "is_suspended",
  "created_at",
  "updated_at",
].join(", ");

export const PROFILE_AVATAR_SELECT = "avatar_url" as const;

export const PROFILE_DETAILS_SELECT = [
  "full_name",
  "phone_number",
].join(", ");

export const PROFILE_WITH_ROLE_SELECT = `
  id,
  full_name,
  phone_number,
  avatar_url,
  role
`;