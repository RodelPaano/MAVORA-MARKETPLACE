export type BusinessModel = {
  id: string;
  owner_id: string;
  business_name: string;
  description: string | null;
  business_type: string | null;
  contact_number: string | null;
  logo_url: string | null;
  gcash_account_name: string | null;
  gcash_account_number: string | null;
  gcash_qr_url: string | null;
  status: string;
  cod_enabled: boolean;
  gcash_enabled: boolean;
  pickup_enabled: boolean;
  delivery_enabled: boolean;
  created_at: string;
  updated_at: string;
};
