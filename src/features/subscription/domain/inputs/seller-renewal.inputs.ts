export type SubmitRenewalInput = {
  businessId: string;
  planId: string;
  receiptUri: string;
  receiptFileName?: string | null;
  receiptMimeType?: string | null;
  reference: string;
};
