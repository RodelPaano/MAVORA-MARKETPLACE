import { AppTables } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { requireSupabase } from "@/core/services/supabase-service";
import type { IReviewsDataSource } from "@/features/reviews/data/datasources/i-reviews-data-source";
import type {
  PendingReviewOrderModel,
  ProductReviewModel,
} from "@/features/reviews/data/models/review.model";
import type { SubmitProductReviewInput } from "@/features/reviews/domain/inputs/review.inputs";

const REVIEW_SELECT = `
  id,
  order_id,
  order_item_id,
  product_id,
  business_id,
  customer_id,
  rating,
  feedback,
  created_at,
  profiles(full_name)
`;

/** Supabase operations for product reviews and pending review prompts. */
export class ReviewsDataSource implements IReviewsDataSource {
  async fetchProductReviews(productId: string): Promise<ProductReviewModel[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.productReviews)
        .select(REVIEW_SELECT)
        .eq("product_id", productId)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      return (data ?? []) as unknown as ProductReviewModel[];
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchPendingReviewOrders(
    customerId: string,
  ): Promise<PendingReviewOrderModel[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.orders)
        .select(
          "id, order_number, business_id, businesses(business_name), order_items(id, product_id, product_name, quantity)",
        )
        .eq("customer_id", customerId)
        .in("status", ["delivered", "picked_up", "completed"])
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      return (data ?? []) as unknown as PendingReviewOrderModel[];
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchReviewedOrderItemIds(customerId: string): Promise<string[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.productReviews)
        .select("order_item_id")
        .eq("customer_id", customerId);

      if (error) throw error;
      return ((data ?? []) as { order_item_id: string }[]).map(
        (row) => row.order_item_id,
      );
    } catch (error) {
      throw mapError(error);
    }
  }

  async submitReview(
    input: SubmitProductReviewInput,
  ): Promise<ProductReviewModel> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.productReviews)
        .insert({
          order_id: input.orderId,
          order_item_id: input.orderItemId,
          product_id: input.productId,
          business_id: input.businessId,
          customer_id: input.customerId,
          rating: input.rating,
          feedback: input.feedback?.trim() || null,
        })
        .select(REVIEW_SELECT)
        .single();

      if (error) throw error;
      return data as unknown as ProductReviewModel;
    } catch (error) {
      throw mapError(error);
    }
  }
}
