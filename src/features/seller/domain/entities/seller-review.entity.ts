export type SellerReviewEntity = {
  id: string;
  productId: string;
  productName: string;
  businessId: string;
  customerId: string;
  reviewerName: string;
  rating: number;
  feedback: string | null;
  createdAt: string;
};

export type SellerRatingCount = {
  rating: number;
  count: number;
};

export type SellerReviewSummaryEntity = {
  totalReviews: number;
  averageRating: number;
  ratingCounts: SellerRatingCount[];
};
