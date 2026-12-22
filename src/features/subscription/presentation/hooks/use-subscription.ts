import { useCallback, useEffect, useState } from "react";
import type { RenewalContext, RenewalPlan, SellerSubscriptionOverview } from "@/features/subscription/presentation/controllers/subscription.controller";
import {
  fetchRenewalContext,
  fetchRenewalPlans,
  fetchSellerSubscriptionOverview,
  submitRenewalRequest,
} from "@/features/subscription/presentation/controllers/subscription.controller";
import type { SubmitRenewalInput } from "@/features/subscription/domain/inputs/seller-renewal.inputs";

export function useSubscription() {
  const [overview, setOverview] = useState<SellerSubscriptionOverview[]>([]);
  const [plans, setPlans] = useState<RenewalPlan[]>([]);
  const [context, setContext] = useState<RenewalContext | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [nextOverview, nextPlans, nextContext] = await Promise.all([
        fetchSellerSubscriptionOverview(),
        fetchRenewalPlans(),
        fetchRenewalContext(),
      ]);
      setOverview(nextOverview);
      setPlans(nextPlans);
      setContext(nextContext);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load subscription.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const submitRenewal = useCallback(
    async (input: SubmitRenewalInput) => {
      setIsSubmitting(true);
      setError(null);
      try {
        await submitRenewalRequest(input);
        await reload();
        return true;
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to submit renewal.");
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [reload],
  );

  return { overview, plans, context, isLoading, isSubmitting, error, reload, submitRenewal };
}
