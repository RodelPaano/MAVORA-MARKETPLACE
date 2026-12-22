/** Status string unions mirrored from the Flutter status classes. */

export const OrderStatus = {
  pending: "pending",
  confirmed: "confirmed",
  preparing: "preparing",
  readyForPickup: "ready_for_pickup",
  outForDelivery: "out_for_delivery",
  delivered: "delivered",
  pickedUp: "picked_up",
  completed: "completed",
  cancelled: "cancelled",
} as const;

export type OrderStatusValue = (typeof OrderStatus)[keyof typeof OrderStatus];

const orderStatusLabels: Record<string, string> = {
  [OrderStatus.pending]: "Pending",
  [OrderStatus.confirmed]: "Confirmed",
  [OrderStatus.preparing]: "Preparing",
  [OrderStatus.readyForPickup]: "Ready for Pickup",
  [OrderStatus.outForDelivery]: "Out for Delivery",
  [OrderStatus.delivered]: "Delivered",
  [OrderStatus.pickedUp]: "Picked Up",
  [OrderStatus.completed]: "Completed",
  [OrderStatus.cancelled]: "Cancelled",
};

export function orderStatusLabel(value: string): string {
  return orderStatusLabels[value] ?? value;
}

export const OrderDoneStatuses = [
  OrderStatus.delivered,
  OrderStatus.pickedUp,
  OrderStatus.completed,
] as const;

/** True when the order is finished (delivered, picked up, or completed). */
export function isOrderStatusDone(value: string): boolean {
  return (
    value === OrderStatus.delivered ||
    value === OrderStatus.pickedUp ||
    value === OrderStatus.completed
  );
}

export const OrderPaymentStatus = {
  unpaid: "unpaid",
  pendingVerification: "pending_verification",
  paid: "paid",
  rejected: "rejected",
  refunded: "refunded",
} as const;

export type OrderPaymentStatusValue =
  (typeof OrderPaymentStatus)[keyof typeof OrderPaymentStatus];

const orderPaymentStatusLabels: Record<string, string> = {
  [OrderPaymentStatus.unpaid]: "Unpaid",
  [OrderPaymentStatus.pendingVerification]: "Awaiting Verification",
  [OrderPaymentStatus.paid]: "Paid",
  [OrderPaymentStatus.rejected]: "Payment Rejected",
  [OrderPaymentStatus.refunded]: "Refunded",
};

export function orderPaymentStatusLabel(value: string): string {
  return orderPaymentStatusLabels[value] ?? value;
}

export const expenseCategories = [
  "product_purchase",
  "gasoline",
  "delivery",
  "transportation",
  "packaging",
  "electricity",
  "water",
  "maintenance",
  "other",
] as const;

export type ExpenseCategory = (typeof expenseCategories)[number];
