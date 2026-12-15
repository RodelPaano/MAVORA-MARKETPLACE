export type CheckoutBusinessRecordDto = {
  id: string;
  business_name: string;
  cod_enabled: boolean;
  delivery_enabled: boolean;
};

export type CheckoutBranchRecordDto = {
  id: string;
  branch_name: string;
  address: string | null;
  barangay: string | null;
  municipality: string | null;
  province: string | null;
  delivery_enabled: boolean;
  delivery_fee: number | string;
  pickup_enabled: boolean;
  businesses: CheckoutBusinessRecordDto | CheckoutBusinessRecordDto[] | null;
};

export type CheckoutWalletRecordDto = {
  id: string;
  provider: string;
  account_name: string | null;
  account_number: string | null;
  qr_storage_path: string | null;
};

export type CheckoutAddressRecordDto = {
  id: string;
  label: string;
  address: string;
  barangay: string | null;
  municipality: string | null;
  province: string | null;
  latitude: number | null;
  longitude: number | null;
  is_default: boolean;
};

export type PlaceCustomerOrderRpcResponseDto = {
  id: string;
};
