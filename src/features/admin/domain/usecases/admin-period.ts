export type AdminPeriod = "all" | "days" | "weeks" | "months";

export type AdminPeriodOption = {
  key: AdminPeriod;
  label: string;
  caption: string;
};

export const ADMIN_PERIOD_OPTIONS: AdminPeriodOption[] = [
  { key: "all", label: "All", caption: "All time" },
  { key: "days", label: "Days", caption: "Last 7 days" },
  { key: "weeks", label: "Weeks", caption: "Last 4 weeks" },
  { key: "months", label: "Months", caption: "Last 12 months" },
];

export function adminPeriodCaption(period: AdminPeriod): string {
  return ADMIN_PERIOD_OPTIONS.find((option) => option.key === period)?.caption ?? "All time";
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function adminPeriodStart(period: AdminPeriod, now: number = Date.now()): number | null {
  if (period === "days") return now - 7 * DAY_MS;
  if (period === "weeks") return now - 28 * DAY_MS;
  if (period === "months") {
    const date = new Date(now);
    date.setMonth(date.getMonth() - 12);
    return date.getTime();
  }
  return null;
}

export function matchesAdminPeriod(
  value: string | null | undefined,
  period: AdminPeriod,
  now: number = Date.now(),
): boolean {
  if (period === "all") return true;
  if (!value) return false;
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return false;
  const start = adminPeriodStart(period, now);
  return start === null ? true : time >= start && time <= now;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfWeek(date: Date): Date {
  const day = startOfDay(date);
  const weekday = day.getDay();
  const diff = weekday === 0 ? 6 : weekday - 1;
  day.setDate(day.getDate() - diff);
  return day;
}

function formatDay(date: Date): string {
  return date.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

export function adminPeriodBucketLabel(
  value: string,
  period: AdminPeriod,
  now: number = Date.now(),
): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  if (period === "days") {
    const today = startOfDay(new Date(now)).getTime();
    const day = startOfDay(date).getTime();
    if (day === today) return "Today";
    if (day === today - DAY_MS) return "Yesterday";
    return formatDay(date);
  }
  if (period === "weeks") {
    const weekStart = startOfWeek(date).getTime();
    const currentWeek = startOfWeek(new Date(now)).getTime();
    if (weekStart === currentWeek) return "This week";
    if (weekStart === currentWeek - 7 * DAY_MS) return "Last week";
    const end = new Date(weekStart + 6 * DAY_MS);
    return `Week of ${formatDay(new Date(weekStart))} – ${formatDay(end)}`;
  }
  return date.toLocaleDateString("en-PH", { month: "long", year: "numeric" });
}

export type AdminOrderStoreSummary<T> = {
  businessId: string;
  businessName: string;
  branches: string[];
  orders: T[];
  totalValue: number;
  latestOrderAt: string;
};

type StoreOrderShape = {
  businessId: string;
  businessName: string;
  branchName: string;
  total: number;
  createdAt: string;
};

export function summarizeAdminOrderStores<T extends StoreOrderShape>(
  orders: T[],
  period: AdminPeriod,
  search: string = "",
  now: number = Date.now(),
): AdminOrderStoreSummary<T>[] {
  const needle = search.trim().toLowerCase();
  const map = new Map<string, AdminOrderStoreSummary<T>>();

  for (const order of orders) {
    if (!matchesAdminPeriod(order.createdAt, period, now)) continue;
    const key = order.businessId || order.businessName;
    let store = map.get(key);
    if (!store) {
      store = {
        businessId: order.businessId || order.businessName,
        businessName: order.businessName || "Store",
        branches: [],
        orders: [],
        totalValue: 0,
        latestOrderAt: order.createdAt,
      };
      map.set(key, store);
    }
    store.orders.push(order);
    store.totalValue += Number.isFinite(order.total) ? order.total : 0;
    if (!store.branches.includes(order.branchName)) store.branches.push(order.branchName);
    if ((order.createdAt ?? "") > (store.latestOrderAt ?? "")) {
      store.latestOrderAt = order.createdAt;
    }
  }

  return Array.from(map.values())
    .filter((store) => {
      if (!needle) return true;
      return (
        store.businessName.toLowerCase().includes(needle) ||
        store.branches.some((branch) => branch.toLowerCase().includes(needle))
      );
    })
    .map((store) => ({
      ...store,
      orders: store.orders
        .slice()
        .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "")),
    }))
    .sort((a, b) => (b.latestOrderAt ?? "").localeCompare(a.latestOrderAt ?? ""));
}

export type AdminOrderBucketGroup<T> = {
  key: string;
  label: string;
  orders: T[];
};

export function groupAdminStoreOrdersByPeriod<T extends { createdAt: string }>(
  orders: T[],
  period: AdminPeriod,
  now: number = Date.now(),
): AdminOrderBucketGroup<T>[] {
  const buckets = new Map<string, AdminOrderBucketGroup<T>>();
  const bucketMode: AdminPeriod = period === "all" ? "months" : period;

  for (const order of orders) {
    const date = new Date(order.createdAt);
    if (Number.isNaN(date.getTime())) continue;
    const label = adminPeriodBucketLabel(order.createdAt, bucketMode, now);
    let key = label;
    if (bucketMode === "months") key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    else if (bucketMode === "weeks") {
      const start = startOfWeek(date);
      key = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}-${String(start.getDate()).padStart(2, "0")}`;
    } else key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { key, label, orders: [] };
      buckets.set(key, bucket);
    }
    bucket.orders.push(order);
  }

  return Array.from(buckets.values())
    .map((bucket) => ({
      ...bucket,
      orders: bucket.orders
        .slice()
        .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "")),
    }))
    .sort((a, b) => b.key.localeCompare(a.key));
}
