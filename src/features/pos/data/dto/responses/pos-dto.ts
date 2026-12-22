export type PosProductLookupDto = {
  branch_product_id: string;
  product_id: string;
  product_name: string;
  selling_price: number | string;
  stock: number | string;
};

export type PosSaleDto = {
  id: string;
  receipt_number: number | string;
  subtotal: number | string;
  discount: number | string;
  total: number | string;
  payment_method: "cash" | "gcash" | "maya" | "card";
  amount_received: number | string;
  change_due: number | string;
  sold_at: string;
  status: "completed" | "voided";
};
