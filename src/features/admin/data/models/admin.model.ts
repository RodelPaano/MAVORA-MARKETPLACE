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
  subscriptionStatus: string | null;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
};

export type AdminOrderModel = {
  id: string;
  orderNumber: number | string;
  status: string;
  paymentStatus: string;
  total: number;
  createdAt: string;
  businessId: string;
  businessName: string;
  branchName: string;
  customerName: string;
};

export type AdminOrderDetailsItemModel = {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  subtotal: number;
};

export type AdminOrderDetailsPaymentModel = {
  id: string;
  amount: number;
  status: string;
  receiptUrl: string | null;
  adminNotes: string | null;
  reviewedAt: string | null;
  createdAt: string;
};

export type AdminOrderDetailsHistoryModel = {
  id: string;
  status: string;
  notes: string | null;
  changedByName: string | null;
  createdAt: string;
};

export type AdminOrderDetailsModel = {
  id: string;
  orderNumber: number | string;
  status: string;
  paymentStatus: string;
  fulfillmentType: string;
  paymentMethod: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  deliveryAddress: string | null;
  pickupTime: string | null;
  createdAt: string;
  updatedAt: string | null;
  customerName: string;
  customerPhone: string | null;
  customerEmail: string | null;
  customerSuspended: boolean;
  customerOrderRestrictedUntil: string | null;
  businessId: string;
  businessName: string;
  businessOwnerName: string | null;
  businessStatus: string | null;
  branchName: string;
  branchAddress: string | null;
  branchContact: string | null;
  items: AdminOrderDetailsItemModel[];
  payments: AdminOrderDetailsPaymentModel[];
  statusHistory: AdminOrderDetailsHistoryModel[];
};

export type AdminStaffModel = {
  memberId: string;
  businessId: string;
  businessName: string;
  profileId: string | null;
  fullName: string;
  email: string | null;
  phone: string | null;
  avatarUrl: string | null;
  staffType: string;
  memberStatus: string;
  memberRole: string;
  roleName: string | null;
  accountRole: string | null;
  isSuspended: boolean;
  branches: string | null;
  createdAt: string;
  removedAt: string | null;
  lastSignInAt: string | null;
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
  createdAt: string | null;
};

export type AdminReviewModel = {
  id: string;
  orderId: string;
  productName: string;
  businessName: string;
  customerId: string;
  reviewerName: string;
  rating: number;
  feedback: string | null;
  createdAt: string;
  updatedAt: string | null;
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
export type AdminOrderDetails = AdminOrderDetailsModel;
export type AdminStaff = AdminStaffModel;
export type AdminApplication = AdminApplicationModel;
export type AdminUser = AdminUserModel;
export type AdminCategory = AdminCategoryModel;
export type AdminSubscriptionPayment = AdminSubscriptionPaymentModel;
export type AdminReview = AdminReviewModel;
