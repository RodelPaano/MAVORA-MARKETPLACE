export type PosLookupBarcodeRequestDto = {
  p_branch_id: string;
  p_code: string;
};

export type PosQuickAddRequestDto = {
  p_branch_id: string;
  p_barcode: string;
  p_name: string;
  p_selling_price: number;
  p_stock: number;
};

export type PosSaleItemRequestDto = {
  branch_product_id: string;
  quantity: number;
  unit_price: number;
};

export type PosCreateSaleRequestDto = {
  p_branch_id: string;
  p_client_sale_id: string;
  p_items: PosSaleItemRequestDto[];
  p_amount_received: number;
  p_payment_method: "cash" | "gcash" | "maya" | "card";
  p_discount: number;
  p_sold_at: null;
};
