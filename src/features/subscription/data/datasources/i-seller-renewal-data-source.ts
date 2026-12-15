import type {
  RenewalContext,
  RenewalPlan,
} from "@/features/subscription/data/models/seller-renewal.model";

/** Seller plan renewal storage contract. */
export interface ISellerRenewalDataSource {
  fetchPlans(): Promise<RenewalPlan[]>;
  fetchContext(): Promise<RenewalContext>;
  submit(input: {
    businessId: string;
    planId: string;
    receiptPath: string;
    reference: string;
  }): Promise<void>;
}
