export type AdminBusinessRowDto = {
  id: string;
  business_name: string;
  status: string;
  created_at: string;
  profiles: { full_name: string } | { full_name: string }[] | null;
};

export type AdminOrderRowDto = {
  id: string;
  order_number: number | string;
  status: string;
  payment_status: string;
  total: number | string;
  created_at: string;
  businesses: { business_name: string } | { business_name: string }[] | null;
  branches: { branch_name: string } | { branch_name: string }[] | null;
};

export type AdminApplicationRowDto = {
  id: string;
  profile_id: string;
  business_name: string;
  business_type: string | null;
  description: string | null;
  contact_number: string | null;
  status: string;
  created_at: string;
  profiles: { full_name: string } | { full_name: string }[] | null;
};

export type AdminProfileRowDto = {
  id: string;
  full_name: string;
  phone_number: string | null;
  role: string;
  is_suspended: boolean;
  created_at: string;
};

export type AdminUserRpcRowDto = {
  id: string;
  email: string | null;
  role: string;
  full_name: string | null;
  phone_number: string | null;
  avatar_url: string | null;
  is_suspended: boolean;
  order_restricted_until: string | null;
  created_at: string;
  updated_at: string | null;
  last_sign_in_at: string | null;
};

export type AdminCategoryRowDto = {
  id: string;
  name: string;
  is_active: boolean;
};

export type AdminPaymentRowDto = {
  id: string;
  amount: number | string;
  payment_method: string;
  reference_number: string | null;
  receipt_url: string | null;
  admin_notes: string | null;
  reviewed_at: string | null;
  status: string;
  created_at: string;
  businesses: { business_name: string } | { business_name: string }[] | null;
  subscription_plans: { plan_name: string } | { plan_name: string }[] | null;
};
