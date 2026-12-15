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
  fullName: string;
  phone: string | null;
  role: string;
  isSuspended: boolean;
  createdAt: string;
};

export type AdminCategoryEntity = {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
};
