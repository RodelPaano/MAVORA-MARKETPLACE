export type CustomerOrderEntity = {
  id: string;
  orderNumber: number | string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  fulfillmentType: string;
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
    productName: string;
    quantity: number;
    unitPrice: number | string;
    subtotal: number | string;
  }[];
};
