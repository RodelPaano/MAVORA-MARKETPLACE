export type SellerOrderSummaryEntity = {
  id: string;
  orderNumber: number | string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  fulfillmentType: string;
  total: number | string;
  createdAt: string;
  customerId: string;
  customerName: string | null;
  customerPhone: string | null;
  businessName: string | null;
  branchName: string | null;
};

export type SellerOrderEntity = SellerOrderSummaryEntity & {
  deliveryAddress: string | null;
  items: {
    id: string;
    productName: string;
    quantity: number;
    unitPrice: number | string;
    subtotal: number | string;
  }[];
  payments: {
    id: string;
    amount: number | string;
    receiptUrl: string;
    paymentProvider: string | null;
    status: string;
  }[];
};
