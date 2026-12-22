export type CustomerOrderModel = {
  id: string;
  order_number: number | string;
  status: string;
  payment_status: string;
  payment_method: string;
  fulfillment_type: string;
  business_id: string;
  subtotal: number | string;
  delivery_fee: number | string;
  total: number | string;
  created_at: string;
  pickup_time: string | null;
  businesses: { business_name: string } | null;
  branches: { branch_name: string } | null;
  order_payments: { payment_provider: string | null }[];
  order_items: {
    id: string;
    product_id: string;
    product_name: string;
    quantity: number;
    unit_price: number | string;
    subtotal: number | string;
    /** Product barcode and SKU, when the product has one. */
    products?:
      | { barcode: string | null; sku: string | null }
      | { barcode: string | null; sku: string | null }[]
      | null;
  }[];
};

export type CustomerOrderStatusEntryModel = {
  id: string;
  status: string;
  notes: string | null;
  created_at: string;
};

export type CustomerOrderDetailModel = CustomerOrderModel & {
  delivery_address: string | null;
  payment: {
    payment_provider: string | null;
    status: string;
    receipt_url: string | null;
  } | null;
  statusHistory: CustomerOrderStatusEntryModel[];
};

export type CustomerOrder = CustomerOrderModel;
export type CustomerOrderStatusEntry = CustomerOrderStatusEntryModel;
export type CustomerOrderDetail = CustomerOrderDetailModel;
