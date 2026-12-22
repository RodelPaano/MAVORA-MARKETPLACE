export type ProductReviewEntity = {
  id: string;
  orderId: string;
  orderItemId: string;
  productId: string;
  businessId: string;
  customerId: string;
  reviewerName: string;
  rating: number;
  feedback: string | null;
  createdAt: string;
};

export type PendingReviewItemEntity = {
  orderId: string;
  orderNumber: number | string;
  businessId: string;
  businessName: string | null;
  orderItemId: string;
  productId: string;
  productName: string;
  quantity: number;
};
