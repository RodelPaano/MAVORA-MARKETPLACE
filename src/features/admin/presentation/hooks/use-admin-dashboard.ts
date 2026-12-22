import { useCallback, useEffect, useState } from "react";
import {
  fetchAdminApplications,
  fetchAdminBusinesses,
  fetchAdminOrders,
  fetchAdminSubscriptionPayments,
  fetchPlatformSummary,
  type AdminApplication,
  type AdminBusiness,
  type AdminOrder,
  type AdminSubscriptionPayment,
  type PlatformSummary,
} from "@/features/admin/presentation/controllers/admin.controller";

export function useAdminDashboard(fromDate: string, toDate: string) {
  const [summary, setSummary] = useState<PlatformSummary | null>(null);
  const [businesses, setBusinesses] = useState<AdminBusiness[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [applications, setApplications] = useState<AdminApplication[]>([]);
  const [payments, setPayments] = useState<AdminSubscriptionPayment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [nextSummary, nextBusinesses, nextOrders, nextApplications, nextPayments] =
        await Promise.all([
          fetchPlatformSummary(fromDate, toDate),
          fetchAdminBusinesses(),
          fetchAdminOrders(),
          fetchAdminApplications(),
          fetchAdminSubscriptionPayments(),
        ]);
      setSummary(nextSummary);
      setBusinesses(nextBusinesses);
      setOrders(nextOrders);
      setApplications(nextApplications);
      setPayments(nextPayments);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load admin data.");
    } finally {
      setIsLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { summary, businesses, orders, applications, payments, isLoading, error, reload };
}
