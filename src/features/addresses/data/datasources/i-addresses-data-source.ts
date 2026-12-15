import type { CustomerAddressRecord } from "@/features/addresses/data/models/customer-address.model";
import type { CustomerAddressInput } from "@/features/addresses/domain/inputs/customer-address.inputs";

/** Customer address storage contract. */
export interface IAddressesDataSource {
  fetchAddresses(customerId: string): Promise<CustomerAddressRecord[]>;
  createAddress(customerId: string, input: CustomerAddressInput): Promise<void>;
  updateAddress(
    customerId: string,
    addressId: string,
    input: CustomerAddressInput,
  ): Promise<void>;
  deleteAddress(customerId: string, addressId: string): Promise<void>;
  setDefault(customerId: string, addressId: string): Promise<void>;
}
