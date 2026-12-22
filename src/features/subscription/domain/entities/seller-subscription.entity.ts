export type SellerSubscriptionEntity = {
  businessId: string;
  businessName: string;
  planId: string;
  planName: string;
  description: string | null;
  monthlyPrice: number;
  features: string[];
  businessLimit: number | null;
  branchLimit: number | null;
  staffLimit: number | null;
  productLimit: number | null;
  productImageLimit: number | null;
  status: string;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
};

export type RenewalPlanEntity = {
  id: string;
  name: string;
  description: string | null;
  monthlyPrice: number;
  trialDays: number;
  features: string[];
  businessLimit: number | null;
  branchLimit: number | null;
  staffLimit: number | null;
  productLimit: number | null;
  productImageLimit: number | null;
};

export type RenewalContextEntity = {
  businessId: string;
  businessName: string;
  currentPlanId: string | null;
  currentPlanName: string | null;
  currentStatus: string | null;
  currentPeriodEnd: string | null;
  pendingPayment: {
    id: string;
    planName: string | null;
    amount: number;
    createdAt: string;
  } | null;
};
