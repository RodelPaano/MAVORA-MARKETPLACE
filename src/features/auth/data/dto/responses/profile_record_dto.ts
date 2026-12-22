export type ProfileRecordDto = {
  id: string;
  role: string;
  full_name: string;
  phone_number: string | null;
  avatar_url: string | null;
  is_suspended: boolean;
  age_verified?: boolean;
  age_verified_at?: string | null;
  created_at: string;
  updated_at: string;
};
