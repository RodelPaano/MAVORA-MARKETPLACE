import { useCallback, useEffect, useRef, useState } from "react";
import type {
  CustomerAddressInput,
} from "@/features/addresses/domain/inputs/customer-address.inputs";
import {
  createCustomerAddress,
  deleteCustomerAddress,
  fetchCustomerAddresses,
  setDefaultCustomerAddress,
  updateCustomerAddress,
  type CustomerAddressRecord,
} from "@/features/addresses/presentation/controllers/addresses.controller";

export function useAddresses(customerId: string | undefined) {
  const [addresses, setAddresses] = useState<CustomerAddressRecord[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(customerId));
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generation = useRef(0);

  const reload = useCallback(async () => {
    const current = ++generation.current;
    if (!customerId) {
      setAddresses([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const rows = await fetchCustomerAddresses(customerId);
      if (current === generation.current) setAddresses(rows);
    } catch (cause) {
      if (current === generation.current) {
        setError(cause instanceof Error ? cause.message : "Unable to load addresses.");
      }
    } finally {
      if (current === generation.current) setIsLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    void reload();
    return () => {
      generation.current += 1;
    };
  }, [reload]);

  const run = useCallback(
    async (task: () => Promise<void>) => {
      setIsMutating(true);
      setError(null);
      try {
        await task();
        await reload();
        return true;
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to save address.");
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [reload],
  );

  return {
    addresses,
    isLoading,
    isMutating,
    error,
    reload,
    createAddress: (input: CustomerAddressInput) =>
      customerId
        ? run(() => createCustomerAddress(customerId, input))
        : Promise.resolve(false),
    updateAddress: (addressId: string, input: CustomerAddressInput) =>
      customerId
        ? run(() => updateCustomerAddress(customerId, addressId, input))
        : Promise.resolve(false),
    deleteAddress: (addressId: string) =>
      customerId
        ? run(() => deleteCustomerAddress(customerId, addressId))
        : Promise.resolve(false),
    setDefaultAddress: (addressId: string) =>
      customerId
        ? run(() => setDefaultCustomerAddress(customerId, addressId))
        : Promise.resolve(false),
  };
}
