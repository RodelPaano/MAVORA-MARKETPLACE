import type { SellerSubscriptionOverview } from "@/features/subscription/data/models/seller-subscription.model";

/** Seller subscription overview contract. */
export interface ISellerSubscriptionDataSource {
  fetchOverview(): Promise<SellerSubscriptionOverview[]>;
}
