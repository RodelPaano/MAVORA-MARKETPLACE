import { useCallback, useEffect, useState } from "react";
import {
  fetchBusinessBranches,
  fetchBusinessPaymentMethods,
  fetchSellerPaymentBusinesses,
  setBusinessCashOnDelivery,
  setBusinessDeliveryEnabled,
  updateBranchFulfillment,
  type BusinessPaymentMethod,
  type SellerBranchFulfillment,
  type SellerPaymentBusiness,
} from "@/features/payment/presentation/controllers/payment.controller";

export function usePaymentSettings(ownerId: string | undefined) {
  const [businesses, setBusinesses] = useState<SellerPaymentBusiness[]>([]);
  const [branches, setBranches] = useState<SellerBranchFulfillment[]>([]);
  const [methods, setMethods] = useState<BusinessPaymentMethod[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(ownerId));
  const [error, setError] = useState<string | null>(null);

  const loadBusinesses = useCallback(async () => {
    if (!ownerId) {
      setBusinesses([]);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      setBusinesses(await fetchSellerPaymentBusinesses(ownerId));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load businesses.");
    } finally {
      setIsLoading(false);
    }
  }, [ownerId]);

  useEffect(() => {
    void loadBusinesses();
  }, [loadBusinesses]);

  const loadSettings = useCallback(async (businessId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const [nextBranches, nextMethods] = await Promise.all([
        fetchBusinessBranches(businessId),
        fetchBusinessPaymentMethods(businessId),
      ]);
      setBranches(nextBranches);
      setMethods(nextMethods);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load payment settings.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const toggleCashOnDelivery = useCallback(
    async (businessId: string, enabled: boolean) => {
      if (!ownerId) return;
      await setBusinessCashOnDelivery(businessId, ownerId, enabled);
      await loadBusinesses();
    },
    [loadBusinesses, ownerId],
  );

  const toggleDelivery = useCallback(
    async (businessId: string, enabled: boolean) => {
      if (!ownerId) return;
      await setBusinessDeliveryEnabled(businessId, ownerId, enabled);
      await loadBusinesses();
    },
    [loadBusinesses, ownerId],
  );

  const saveBranchFulfillment = useCallback(
    async (
      branchId: string,
      businessId: string,
      input: Omit<SellerBranchFulfillment, "id" | "branch_name">,
    ) => {
      await updateBranchFulfillment(branchId, businessId, input);
      await loadSettings(businessId);
    },
    [loadSettings],
  );

  return {
    businesses,
    branches,
    methods,
    isLoading,
    error,
    reloadBusinesses: loadBusinesses,
    loadSettings,
    toggleCashOnDelivery,
    toggleDelivery,
    saveBranchFulfillment,
  };
}
