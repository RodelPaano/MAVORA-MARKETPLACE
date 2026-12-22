export type SubmitProductReviewInput = {
  customerId: string;
  orderId: string;
  orderItemId: string;
  productId: string;
  businessId: string;
  rating: number;
  feedback?: string | null;
};
