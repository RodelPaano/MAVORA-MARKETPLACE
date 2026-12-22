import type { Href } from "expo-router";

import type { NotificationEntity } from "@/features/notification/domain/entities/notification.entity";

function encodeId(value: string): string {
  return encodeURIComponent(value);
}

function withQuery(path: string, key: string, id: string | null): Href | null {
  if (!id) return null;
  return `${path}?${key}=${encodeId(id)}` as Href;
}

/** Customer notification -> related order details page. */
export function resolveCustomerNotificationTarget(
  notification: NotificationEntity,
): Href | null {
  const id = notification.entityId;
  if (
    notification.entityType === "order" ||
    notification.type.startsWith("order_") ||
    notification.type.startsWith("payment_")
  ) {
    return id ? (`/order/${encodeId(id)}` as Href) : "/orders";
  }
  return null;
}

/** Seller notification -> related order, subscription, or store page. */
export function resolveSellerNotificationTarget(
  notification: NotificationEntity,
): Href | null {
  const id = notification.entityId;
  const type = notification.type;
  if (notification.entityType === "order" || type.startsWith("order_")) {
    return id ? (`/seller-order/${encodeId(id)}` as Href) : "/seller-orders";
  }
  if (notification.entityType === "booking" || type.startsWith("booking_")) {
    return "/live-sales";
  }
  if (notification.entityType === "product_review" || type.startsWith("review_")) {
    return "/seller-reviews";
  }
  if (notification.entityType === "product" || type === "low_stock") {
    return "/seller-products";
  }
  if (notification.entityType === "expense") {
    return "/expenses";
  }
  if (
    notification.entityType === "business" ||
    notification.entityType === "subscription_payment" ||
    type.startsWith("subscription_") ||
    type.startsWith("payment_") ||
    type.startsWith("application_")
  ) {
    return "/subscription";
  }
  if (notification.entityType === "seller_application") {
    return "/seller-profile";
  }
  return null;
}

/** Admin notification -> related page that opens the matching item. */
export function resolveAdminNotificationTarget(
  notification: NotificationEntity,
): Href | null {
  const id = notification.entityId;
  const type = notification.type;
  switch (notification.entityType) {
    case "order":
      return withQuery("/admin-orders", "orderId", id) ?? "/admin-orders";
    case "seller_application":
      return withQuery("/applications", "applicationId", id) ?? "/applications";
    case "business":
      return withQuery("/businesses", "businessId", id) ?? "/businesses";
    case "subscription_payment":
      return withQuery("/subscriptions", "paymentId", id) ?? "/subscriptions";
    case "product_review":
      return withQuery("/admin-reviews", "reviewId", id) ?? "/admin-reviews";
    default:
      if (type.startsWith("order_")) {
        return withQuery("/admin-orders", "orderId", id) ?? "/admin-orders";
      }
      if (type.startsWith("application_")) {
        return withQuery("/applications", "applicationId", id) ?? "/applications";
      }
      if (type.startsWith("payment_") || type.startsWith("subscription_")) {
        return withQuery("/subscriptions", "paymentId", id) ?? "/subscriptions";
      }
      if (type.startsWith("business_")) {
        return withQuery("/businesses", "businessId", id) ?? "/businesses";
      }
      return null;
  }
}
