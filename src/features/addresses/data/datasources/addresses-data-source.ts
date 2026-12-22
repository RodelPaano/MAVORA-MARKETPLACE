import { AppTables } from "@/core/constants/app-tables";
import { RateLimitExceededError, mapError } from "@/core/errors/app-error";
import { AppRateLimits } from "@/core/network/rate-limiter";
import { requireSupabase } from "@/core/services/supabase-service";
import type { AddressRecordDto } from "@/features/addresses/data/dto/responses/address-dto";
import type { CustomerAddressRecord } from "@/features/addresses/data/models/customer-address.model";
import type { CustomerAddressInput } from "@/features/addresses/domain/inputs/customer-address.inputs";
import type { IAddressesDataSource } from "@/features/addresses/data/datasources/i-addresses-data-source";

export type { CustomerAddressInput } from "@/features/addresses/domain/inputs/customer-address.inputs";
export type { CustomerAddressRecord } from "@/features/addresses/data/models/customer-address.model";

const ADDRESS_SELECT =
  "id, label, address, barangay, municipality, province, latitude, longitude, is_default, created_at";

function mapAddress(row: AddressRecordDto): CustomerAddressRecord {
  return {
    id: row.id,
    label: row.label,
    address: row.address,
    barangay: row.barangay,
    municipality: row.municipality,
    province: row.province,
    latitude: row.latitude,
    longitude: row.longitude,
    isDefault: row.is_default,
    createdAt: row.created_at,
  };
}

/** Supabase operations for customer addresses. */
export class AddressesDataSource implements IAddressesDataSource {
  async fetchAddresses(customerId: string): Promise<CustomerAddressRecord[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.customerAddresses)
        .select(ADDRESS_SELECT)
        .eq("customer_id", customerId)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return ((data ?? []) as AddressRecordDto[]).map(mapAddress);
    } catch (error) {
      throw mapError(error);
    }
  }

  async createAddress(
    customerId: string,
    input: CustomerAddressInput,
  ): Promise<void> {
    try {
      const client = requireSupabase();
      if (input.isDefault) {
        await this.clearDefaultAddress(customerId);
      }
      const { error } = await client.from(AppTables.customerAddresses).insert({
        customer_id: customerId,
        label: input.label.trim(),
        address: input.address.trim(),
        barangay: input.barangay?.trim() || null,
        municipality: input.municipality?.trim() || null,
        province: input.province?.trim() || null,
        latitude: input.latitude,
        longitude: input.longitude,
        is_default: input.isDefault,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async updateAddress(
    customerId: string,
    addressId: string,
    input: CustomerAddressInput,
  ): Promise<void> {
    try {
      const client = requireSupabase();
      if (input.isDefault) {
        await this.clearDefaultAddress(customerId, addressId);
      }
      const { error } = await client
        .from(AppTables.customerAddresses)
        .update({
          label: input.label.trim(),
          address: input.address.trim(),
          barangay: input.barangay?.trim() || null,
          municipality: input.municipality?.trim() || null,
          province: input.province?.trim() || null,
          latitude: input.latitude,
          longitude: input.longitude,
          is_default: input.isDefault,
        })
        .eq("id", addressId)
        .eq("customer_id", customerId);
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async deleteAddress(customerId: string, addressId: string): Promise<void> {
    try {
      const { error } = await requireSupabase()
        .from(AppTables.customerAddresses)
        .delete()
        .eq("id", addressId)
        .eq("customer_id", customerId);
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async setDefault(customerId: string, addressId: string): Promise<void> {
    try {
      await this.clearDefaultAddress(customerId, addressId);
      const { error } = await requireSupabase()
        .from(AppTables.customerAddresses)
        .update({ is_default: true })
        .eq("id", addressId)
        .eq("customer_id", customerId);
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  /** Clears the default flag on every other address of this customer. */
  private async clearDefaultAddress(
    customerId: string,
    keepId?: string,
  ): Promise<void> {
    let request = requireSupabase()
      .from(AppTables.customerAddresses)
      .update({ is_default: false })
      .eq("customer_id", customerId)
      .eq("is_default", true);

    if (keepId) request = request.neq("id", keepId);

    const { error } = await request;
    if (error) throw error;
  }
}

const dataSource = new AddressesDataSource();

function validate(input: CustomerAddressInput) {
  if (!input.label.trim()) throw new Error("Enter a label such as Home or Work.");
  if (!input.address.trim()) throw new Error("Enter the street address.");
  if ((input.latitude === null) !== (input.longitude === null)) {
    throw new Error("Enter both latitude and longitude, or leave both empty.");
  }
  if (input.latitude !== null && (input.latitude < -90 || input.latitude > 90)) {
    throw new Error("Latitude must be between -90 and 90.");
  }
  if (input.longitude !== null && (input.longitude < -180 || input.longitude > 180)) {
    throw new Error("Longitude must be between -180 and 180.");
  }
}

export async function fetchCustomerAddresses(
  customerId: string,
): Promise<CustomerAddressRecord[]> {
  return dataSource.fetchAddresses(customerId);
}

export async function createCustomerAddress(
  customerId: string,
  input: CustomerAddressInput,
): Promise<void> {
  if (!AppRateLimits.sensitiveActions.tryRegister(`address:${customerId}`)) {
    throw RateLimitExceededError();
  }
  validate(input);
  await dataSource.createAddress(customerId, input);
}

export async function updateCustomerAddress(
  customerId: string,
  addressId: string,
  input: CustomerAddressInput,
): Promise<void> {
  if (!AppRateLimits.sensitiveActions.tryRegister(`address:${customerId}`)) {
    throw RateLimitExceededError();
  }
  validate(input);
  await dataSource.updateAddress(customerId, addressId, input);
}

export async function deleteCustomerAddress(
  customerId: string,
  addressId: string,
): Promise<void> {
  if (!AppRateLimits.sensitiveActions.tryRegister(`address:${customerId}`)) {
    throw RateLimitExceededError();
  }
  await dataSource.deleteAddress(customerId, addressId);
}

export async function setDefaultCustomerAddress(
  customerId: string,
  addressId: string,
): Promise<void> {
  if (!AppRateLimits.sensitiveActions.tryRegister(`address:${customerId}`)) {
    throw RateLimitExceededError();
  }
  await dataSource.setDefault(customerId, addressId);
}

