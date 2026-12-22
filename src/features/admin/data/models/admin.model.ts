export type PlatformSummaryModel = {
  subscriptionRevenue: number;
  pendingPayments: number;
  activeBusinesses: number;
  trialBusinesses: number;
  suspendedBusinesses: number;
  totalOrders: number;
  orderRevenue: number;
};

export type AdminBusinessModel = {
  id: string;
  name: string;
  status: string;
  ownerName: string;
  createdAt: string;
};

export type AdminOrderModel = {
  id: string;
  orderNumber: number | string;
  status: string;
  paymentStatus: string;
  total: number;
  createdAt: string;
  businessName: string;
  branchName: string;
};

export type AdminApplicationModel = {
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

export type AdminUserModel = {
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

export type AdminCategoryModel = {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
};

export type AdminSubscriptionPaymentModel = {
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

export type PlatformSummary = PlatformSummaryModel;
export type AdminBusiness = AdminBusinessModel;
export type AdminOrder = AdminOrderModel;
export type AdminApplication = AdminApplicationModel;
export type AdminUser = AdminUserModel;
export type AdminCategory = AdminCategoryModel;
export type AdminSubscriptionPayment = AdminSubscriptionPaymentModel;
