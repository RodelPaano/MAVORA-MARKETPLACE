import type { PosPaymentMethod } from "../../domain/entities/pos.entity";

export type PosProductLookupModel = {
  branchProductId: string;
  productId: string;
  productName: string;
  sellingPrice: number;
  stock: number;
};

export type PosSaleModel = {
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
