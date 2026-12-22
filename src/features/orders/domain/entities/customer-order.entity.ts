export type CustomerOrderEntity = {
  id: string;
  orderNumber: number | string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  fulfillmentType: string;
  businessId: string;
  subtotal: number | string;
  deliveryFee: number | string;
  total: number | string;
  createdAt: string;
  pickupTime: string | null;
  businessName: string | null;
  branchName: string | null;
  paymentProvider: string | null;
  items: {
    id: string;
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number | string;
    subtotal: number | string;
  }[];
};

export type CustomerOrderStatusEntryEntity = {
  id: string;
  status: string;
  notes: string | null;
  createdAt: string;
};

export type CustomerOrderDetailEntity = CustomerOrderEntity & {
  deliveryAddress: string | null;
  payment: {
    paymentProvider: string | null;
    status: string;
    receiptUrl: string | null;
  } | null;
  statusHistory: CustomerOrderStatusEntryEntity[];
};
