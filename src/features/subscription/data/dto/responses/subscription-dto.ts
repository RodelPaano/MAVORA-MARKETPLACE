export type SubscriptionPlanRowDto = {
  id: string;
  plan_name: string;
  description: string | null;
  monthly_price: number | string;
  trial_days: number | null;
  features: unknown;
  business_limit: number | null;
  branch_limit: number | null;
  staff_limit: number | null;
  product_limit: number | null;
  product_image_limit: number | null;
};

export type SubscriptionOverviewRowDto = {
  business_id: string;
  business_name: string;
  plan_id: string;
  plan_name: string;
  description: string | null;
  monthly_price: number | string;
  features: unknown;
  business_limit: number | null;
  branch_limit: number | null;
  staff_limit: number | null;
  product_limit: number | null;
  product_image_limit: number | null;
  status: string;
  trial_ends_at: string | null;
  current_period_end: string | null;
};
