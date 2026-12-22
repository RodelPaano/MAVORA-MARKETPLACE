export type BusinessRecordDto = {
  id: string;
  business_name: string;
  logo_url: string | null;
  status: string;
};

export type StoreBranchRecordDto = {
  id: string;
  branch_name: string;
  address: string | null;
  barangay: string | null;
  municipality: string | null;
  province: string | null;
  contact_number?: string | null;
  delivery_enabled?: boolean | null;
  pickup_enabled?: boolean | null;
  status: string;
};

export type StorefrontRecordDto = BusinessRecordDto & {
  description: string | null;
  business_type: string | null;
  contact_number: string | null;
  store_theme?: string | null;
  store_font?: string | null;
  branches: StoreBranchRecordDto[] | null;
};
