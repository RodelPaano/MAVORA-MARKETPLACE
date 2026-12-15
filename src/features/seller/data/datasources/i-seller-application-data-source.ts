import type { SellerApplicationModel } from "@/features/seller/data/models/seller-application.model";
import type { SellerApplicationInput } from "@/features/seller/domain/inputs/seller-application.inputs";

/** Seller application storage contract. */
export interface ISellerApplicationDataSource {
  fetchMine(): Promise<SellerApplicationModel[]>;
  submit(profileId: string, input: SellerApplicationInput): Promise<void>;
}
