import type { CustomerAddressEntity } from "../entities/customer-address.entity";
import type { CustomerAddressInput } from "../inputs/customer-address.inputs";

export interface IAddressesRepository {
  fetchAddresses(customerId: string): Promise<CustomerAddressEntity[]>;
  createAddress(customerId: string, input: CustomerAddressInput): Promise<void>;
  updateAddress(
    customerId: string,
    addressId: string,
    input: CustomerAddressInput,
  ): Promise<void>;
  deleteAddress(customerId: string, addressId: string): Promise<void>;
  setDefault(customerId: string, addressId: string): Promise<void>;
}
