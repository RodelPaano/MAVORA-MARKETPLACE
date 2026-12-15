import type { CustomerCartModel } from "./cart-item-model";

export type CheckoutBusinessModel = {
  id: string;
  businessName: string;
  cashOnDeliveryEnabled: boolean;
  deliveryEnabled: boolean;
};

export type CheckoutBranchModel = {
  id: string;
  branchName: string;
  address: string | null;
  barangay: string | null;
  municipality: string | null;
  province: string | null;
  deliveryEnabled: boolean;
  deliveryFee: number;
  pickupEnabled: boolean;
  business: CheckoutBusinessModel | null;
};

export type CheckoutWalletModel = {
  id: string;
  provider: string;
  accountName: string | null;
  accountNumber: string | null;
  qrStoragePath: string | null;
};

export type CheckoutAddressModel = {
  id: string;
  label: string;
  address: string;
  barangay: string | null;
  municipality: string | null;
  province: string | null;
  latitude: number | null;
  longitude: number | null;
  isDefault: boolean;
};

export type CheckoutDetailsModel = {
  cart: CustomerCartModel;
  branch: CheckoutBranchModel;
  wallets: CheckoutWalletModel[];
  addresses: CheckoutAddressModel[];
};
