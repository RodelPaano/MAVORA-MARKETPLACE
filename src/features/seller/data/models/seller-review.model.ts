export type SellerReviewModel = {
  id: string;
  product_id: string;
  product_name: string;
  business_id: string;
  customer_id: string;
  reviewer_name: string;
  rating: number;
  feedback: string | null;
  created_at: string;
};
