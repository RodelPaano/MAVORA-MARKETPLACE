export type CheckoutCartItemEntity = {
  id: string;
  quantity: number;
  productId: string;
  productName: string | null;
  imageUrl: string | null;
  sellingPrice: number;
  stock: number;
  isAvailable: boolean;
};

export type CheckoutCartEntity = {
  id: string;
  branchId: string;
  branchName: string | null;
  businessName: string | null;
  cartItems: CheckoutCartItemEntity[];
};

export type CheckoutBusinessEntity = {
  id: string;
  businessName: string;
  cashOnDeliveryEnabled: boolean;
  deliveryEnabled: boolean;
};

export type CheckoutBranchEntity = {
  id: string;
  branchName: string;
  address: string | null;
  barangay: string | null;
  municipality: string | null;
  province: string | null;
  deliveryEnabled: boolean;
  deliveryFee: number;
  pickupEnabled: boolean;
  business: CheckoutBusinessEntity | null;
};

export type CheckoutWalletEntity = {
  id: string;
  provider: string;
  accountName: string | null;
  accountNumber: string | null;
  qrStoragePath: string | null;
};

export type CheckoutAddressEntity = {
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

export type CheckoutDetailsEntity = {
  cart: CheckoutCartEntity;
  branch: CheckoutBranchEntity;
  wallets: CheckoutWalletEntity[];
  addresses: CheckoutAddressEntity[];
};
