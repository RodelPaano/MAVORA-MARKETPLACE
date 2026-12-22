export type ProductReviewProfileModel = {
  full_name: string | null;
};

export type ProductReviewModel = {
  id: string;
  order_id: string;
  order_item_id: string;
  product_id: string;
  business_id: string;
  customer_id: string;
  rating: number;
  feedback: string | null;
  created_at: string;
  profiles: ProductReviewProfileModel | ProductReviewProfileModel[] | null;
};

export type PendingReviewOrderItemModel = {
  id: string;
  product_id: string;
  product_name: string;
  quantity: number;
};

export type PendingReviewOrderModel = {
  id: string;
  order_number: number | string;
  business_id: string;
  businesses: { business_name: string } | { business_name: string }[] | null;
  order_items: PendingReviewOrderItemModel[] | null;
};
