export type PlatformSummaryEntity = {
  subscriptionRevenue: number;
  pendingPayments: number;
  activeBusinesses: number;
  trialBusinesses: number;
  suspendedBusinesses: number;
  totalOrders: number;
  orderRevenue: number;
};

export type AdminBusinessEntity = {
  id: string;
  name: string;
  status: string;
  ownerName: string;
  createdAt: string;
};

export type AdminOrderEntity = {
  id: string;
  orderNumber: number | string;
  status: string;
  paymentStatus: string;
  total: number;
  createdAt: string;
  businessName: string;
  branchName: string;
};

export type AdminApplicationEntity = {
  id: string;
  profileId: string;
  applicantName: string;
  businessName: string;
  businessType: string | null;
  description: string | null;
  contactNumber: string | null;
  status: string;
  createdAt: string;
};

export type AdminUserEntity = {
  id: string;
  email: string | null;
  fullName: string;
  phone: string | null;
  avatarUrl: string | null;
  role: string;
  isSuspended: boolean;
  orderRestrictedUntil: string | null;
  createdAt: string;
  updatedAt: string | null;
  lastSignInAt: string | null;
};

export type AdminCategoryEntity = {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
};

export type AdminSubscriptionPaymentEntity = {
  id: string;
  businessName: string;
  planName: string | null;
  amount: number;
  method: string;
  reference: string | null;
  receiptPath: string | null;
  status: string;
  adminNotes: string | null;
  reviewedAt: string | null;
  createdAt: string;
};
