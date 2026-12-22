export type AdminBusinessSubscriptionRowDto = {
  status: string;
  trial_ends_at: string | null;
  current_period_end: string | null;
  created_at: string;
};

export type AdminBusinessRowDto = {
  id: string;
  business_name: string;
  status: string;
  created_at: string;
  profiles: { full_name: string } | { full_name: string }[] | null;
  subscriptions?:
    | AdminBusinessSubscriptionRowDto
    | AdminBusinessSubscriptionRowDto[]
    | null;
};

export type AdminOrderRowDto = {
  id: string;
  order_number: number | string;
  status: string;
  payment_status: string;
  total: number | string;
  created_at: string;
  businesses:
    | { id?: string; business_name: string }
    | { id?: string; business_name: string }[]
    | null;
  branches: { branch_name: string } | { branch_name: string }[] | null;
  profiles: { full_name: string | null } | { full_name: string | null }[] | null;
};

export type AdminOrderDetailsItemDto = {
  id: string;
  productId: string;
  productName: string;
  quantity: number | string;
  unitPrice: number | string;
  unitCost: number | string;
  subtotal: number | string;
};

export type AdminOrderDetailsPaymentDto = {
  id: string;
  amount: number | string;
  status: string;
  receiptUrl: string | null;
  adminNotes: string | null;
  reviewedAt: string | null;
  createdAt: string;
};

export type AdminOrderDetailsHistoryDto = {
  id: string;
  status: string;
  notes: string | null;
  changedByName: string | null;
  createdAt: string;
};

export type AdminOrderDetailsDto = {
  id: string;
  orderNumber: number | string;
  status: string;
  paymentStatus: string;
  fulfillmentType: string;
  paymentMethod: string;
  subtotal: number | string;
  deliveryFee: number | string;
  total: number | string;
  deliveryAddress: string | null;
  pickupTime: string | null;
  createdAt: string;
  updatedAt: string | null;
  customerName: string | null;
  customerPhone: string | null;
  customerEmail: string | null;
  customerSuspended: boolean | null;
  customerOrderRestrictedUntil: string | null;
  businessId: string;
  businessName: string | null;
  businessOwnerName: string | null;
  businessStatus: string | null;
  branchName: string | null;
  branchAddress: string | null;
  branchContact: string | null;
  items: AdminOrderDetailsItemDto[] | null;
  payments: AdminOrderDetailsPaymentDto[] | null;
  statusHistory: AdminOrderDetailsHistoryDto[] | null;
};

export type AdminStaffRowDto = {
  member_id: string;
  business_id: string;
  business_name: string;
  profile_id: string | null;
  full_name: string | null;
  email: string | null;
  phone_number: string | null;
  avatar_url: string | null;
  staff_type: string;
  member_status: string;
  member_role: string;
  role_name: string | null;
  account_role: string | null;
  is_suspended: boolean;
  branches: string | null;
  created_at: string;
  removed_at: string | null;
  last_sign_in_at: string | null;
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
  created_at?: string | null;
};

export type AdminReviewRowDto = {
  id: string;
  order_id: string;
  product_id: string | null;
  customer_id: string | null;
  rating: number | string;
  feedback: string | null;
  created_at: string;
  updated_at: string | null;
  products: { name: string | null } | { name: string | null }[] | null;
  businesses: { business_name: string | null } | { business_name: string | null }[] | null;
  profiles: { full_name: string | null } | { full_name: string | null }[] | null;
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
