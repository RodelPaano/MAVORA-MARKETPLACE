import type { PosPaymentMethod } from "../entities/pos.entity";

export type PosBarcodeLookupInput = {
  branchId: string;
  barcode: string;
};

export type PosQuickAddProductInput = {
  branchId: string;
  barcode: string;
  name: string;
  sellingPrice: number;
  stock: number;
};

export type PosSaleItemInput = {
  branchProductId: string;
  quantity: number;
  unitPrice: number;
};

export type PosCreateSaleInput = {
  branchId: string;
  clientSaleId: string;
  items: PosSaleItemInput[];
  amountReceived: number;
  paymentMethod: PosPaymentMethod;
  discount?: number;
};
