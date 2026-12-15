/** Seller workspace access contract. */
export interface IAuthSellerAccessDataSource {
  hasWorkspaceAccess(profileId: string): Promise<boolean>;
}
