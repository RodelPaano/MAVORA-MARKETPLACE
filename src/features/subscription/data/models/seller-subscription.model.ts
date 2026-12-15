export type SellerSubscriptionOverviewModel = {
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

export type SellerSubscriptionOverview = SellerSubscriptionOverviewModel;
