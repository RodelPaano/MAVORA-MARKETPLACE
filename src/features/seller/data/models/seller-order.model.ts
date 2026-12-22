export type SellerOrderSummaryModel = {
  id: string;
  order_number: number | string;
  status: string;
  payment_status: string;
  payment_method: string;
  fulfillment_type: string;
  total: number | string;
  created_at: string;
  customer_id: string;
  businesses: { business_name: string; owner_id: string } | null;
  branches: { branch_name: string } | null;
  profiles: { full_name: string; phone_number: string | null } | null;
};

export type SellerOrderModel = SellerOrderSummaryModel & {
  delivery_address: string | null;
  order_items: {
    id: string;
    product_name: string;
    quantity: number;
    unit_price: number | string;
    subtotal: number | string;
  }[];
  order_payments: {
    id: string;
    amount: number | string;
    receipt_url: string;
    payment_provider: string | null;
    status: string;
  }[];
};

export type SellerOrderSummary = SellerOrderSummaryModel;
export type SellerOrder = SellerOrderModel;
