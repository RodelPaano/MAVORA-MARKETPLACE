export type SellerPaymentBusinessModel = {
  id: string;
  owner_id: string;
  business_name: string;
  cod_enabled: boolean;
  delivery_enabled: boolean;
  status: string;
};

export type SellerBranchFulfillmentModel = {
  id: string;
  branch_name: string;
  delivery_enabled: boolean;
  delivery_fee: number | string;
  pickup_enabled: boolean;
};

export type BusinessPaymentMethodModel = {
  id: string;
  business_id: string;
  provider: string;
  account_name: string | null;
  account_number: string | null;
  qr_storage_path: string | null;
  is_enabled: boolean;
};

export type SellerPaymentBusiness = SellerPaymentBusinessModel;
export type SellerBranchFulfillment = SellerBranchFulfillmentModel;
export type BusinessPaymentMethod = BusinessPaymentMethodModel;
