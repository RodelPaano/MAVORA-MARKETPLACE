export type PaymentMethodInput = {
  provider: string;
  account_name: string | null;
  account_number: string | null;
  qr_storage_path: string | null;
  is_enabled: boolean;
};

export type BranchFulfillmentInput = Omit<
  {
    id: string;
    branch_name: string;
    delivery_enabled: boolean;
    delivery_fee: number | string;
    pickup_enabled: boolean;
  },
  "id" | "branch_name"
>;
