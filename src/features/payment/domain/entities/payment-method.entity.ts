export type SellerPaymentBusinessEntity = {
  id: string;
  ownerId: string;
  businessName: string;
  codEnabled: boolean;
  deliveryEnabled: boolean;
  status: string;
};

export type SellerBranchFulfillmentEntity = {
  id: string;
  branchName: string;
  deliveryEnabled: boolean;
  deliveryFee: number | string;
  pickupEnabled: boolean;
};

export type BusinessPaymentMethodEntity = {
  id: string;
  businessId: string;
  provider: string;
  accountName: string | null;
  accountNumber: string | null;
  qrStoragePath: string | null;
  isEnabled: boolean;
};
