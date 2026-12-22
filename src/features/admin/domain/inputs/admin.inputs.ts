export type ReviewBusinessInput = {
  businessId: string;
  action: "approve" | "reject";
  notes: string | null;
};

export type ReviewSellerApplicationInput = {
  applicationId: string;
  status: "approved" | "rejected";
  notes: string | null;
};

export type ReviewSubscriptionPaymentInput = {
  paymentId: string;
  action: "approve" | "reject";
  notes: string | null;
};

export type UpdateAdminReviewInput = {
  reviewId: string;
  rating: number;
  feedback: string | null;
};

export type PlatformSummaryRangeInput = {
  fromDate: string;
  toDate: string;
};
