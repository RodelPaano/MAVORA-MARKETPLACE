import { OrderStatus, isOrderStatusDone } from "@/core/constants/status";

export type OrderListCategory =
  | "all"
  | "pending"
  | "in_progress"
  | "completed"
  | "cancelled";

export type OrderListSort =
  | "newest"
  | "oldest"
  | "highest_total"
  | "lowest_total";

export const ORDER_LIST_CATEGORIES: { key: OrderListCategory; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "in_progress", label: "In progress" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

export const ORDER_LIST_SORTS: { key: OrderListSort; label: string }[] = [
  { key: "newest", label: "Newest first" },
  { key: "oldest", label: "Oldest first" },
  { key: "highest_total", label: "Highest total" },
  { key: "lowest_total", label: "Lowest total" },
];

export type OrderListLike = {
  status: string;
  created_at: string;
  total: number | string;
};

/** Group every order status into one clear list category. */
export function orderListCategory(status: string): Exclude<OrderListCategory, "all"> {
  const value = status.toLowerCase();
  if (value === OrderStatus.pending) return "pending";
  if (isOrderStatusDone(value)) return "completed";
  if (value === OrderStatus.cancelled || value === "rejected") return "cancelled";
  return "in_progress";
}

export function emptyOrderCategoryCounts(): Record<OrderListCategory, number> {
  return { all: 0, pending: 0, in_progress: 0, completed: 0, cancelled: 0 };
}

export function countOrdersByCategory<T extends OrderListLike>(
  orders: readonly T[],
): Record<OrderListCategory, number> {
  const counts = emptyOrderCategoryCounts();
  for (const order of orders) {
    counts.all += 1;
    counts[orderListCategory(order.status)] += 1;
  }
  return counts;
}

export function filterAndSortOrderList<T extends OrderListLike>(
  orders: readonly T[],
  category: OrderListCategory,
  sort: OrderListSort,
): T[] {
  const list = orders.filter(
    (order) => category === "all" || orderListCategory(order.status) === category,
  );
  const time = (value: string) => {
    const parsed = new Date(value).getTime();
    return Number.isNaN(parsed) ? 0 : parsed;
  };
  const total = (value: number | string) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };
  return list.slice().sort((a, b) => {
    switch (sort) {
      case "oldest":
        return time(a.created_at) - time(b.created_at);
      case "highest_total":
        return total(b.total) - total(a.total);
      case "lowest_total":
        return total(a.total) - total(b.total);
      default:
        return time(b.created_at) - time(a.created_at);
    }
  });
}
