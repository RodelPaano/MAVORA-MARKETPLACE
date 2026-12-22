export type BranchFulfillmentRowDto = {
  id: string;
  branch_name: string;
  delivery_enabled: boolean | null;
  delivery_fee: number | string | null;
  pickup_enabled: boolean | null;
};

export type BusinessPaymentMethodRowDto = {
  id: string;
  business_id: string;
  provider: string;
  account_name: string | null;
  account_number: string | null;
  qr_storage_path: string | null;
  is_enabled: boolean;
};
