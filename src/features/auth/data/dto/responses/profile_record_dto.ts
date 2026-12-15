export type ProfileRecordDto = {
  id: string;
  role: string;
  full_name: string;
  phone_number: string | null;
  avatar_url: string | null;
  is_suspended: boolean;
  created_at: string;
  updated_at: string;
};
