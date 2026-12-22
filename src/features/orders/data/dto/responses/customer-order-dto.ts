import type {
  CustomerOrderDetailModel,
  CustomerOrderModel,
} from "@/features/orders/data/models/customer-order.model";

export type CustomerOrderRecordDto = Omit<
  CustomerOrderModel,
  "businesses" | "branches" | "order_payments"
> & {
  businesses: { business_name: string } | { business_name: string }[] | null;
  branches: { branch_name: string } | { branch_name: string }[] | null;
  order_payments: { payment_provider: string | null }[] | null;
};

export type OrderDetailRowDto = Omit<
  CustomerOrderDetailModel,
  | "businesses"
  | "branches"
  | "order_payments"
  | "payment"
  | "statusHistory"
> & {
  businesses: { business_name: string } | { business_name: string }[] | null;
  branches: { branch_name: string } | { branch_name: string }[] | null;
  order_payments:
    | { payment_provider: string | null; status: string; receipt_url: string | null }[]
    | null;
};
