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
  status: string;
  created_at: string;
  businesses: { business_name: string } | { business_name: string }[] | null;
};
