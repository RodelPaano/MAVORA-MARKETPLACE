/** One plan a seller can move to. */
export type RenewalPlanModel = {
  id: string;
  name: string;
  description: string | null;
  monthlyPrice: number;
  trialDays: number;
  features: string[];
  branchLimit: number | null;
  staffLimit: number | null;
  productLimit: number | null;
  productImageLimit: number | null;
};

export type RenewalContextModel = {
  businessId: string;
  businessName: string;
  currentPlanId: string | null;
  currentPlanName: string | null;
  currentStatus: string | null;
  currentPeriodEnd: string | null;
  /** A payment already sent and not yet reviewed. */
  pendingPayment: {
    id: string;
    planName: string | null;
    amount: number;
    createdAt: string;
  } | null;
};

export type RenewalPlan = RenewalPlanModel;
export type RenewalContext = RenewalContextModel;
