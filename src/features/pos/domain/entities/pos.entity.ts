export type PosPaymentMethod = "cash" | "gcash" | "maya" | "card";

export type PosProductLookupEntity = {
  branchProductId: string;
  productId: string;
  productName: string;
  sellingPrice: number;
  stock: number;
};

export type PosSaleEntity = {
  id: string;
  receiptNumber: string;
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: PosPaymentMethod;
  amountReceived: number;
  changeDue: number;
  soldAt: string;
  status: "completed" | "voided";
};
