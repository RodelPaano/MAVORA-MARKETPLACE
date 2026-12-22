import type { IAddressesRepository } from "@/features/addresses/domain/repositories/i-addresses.repository";
import type { CustomerAddressEntity } from "@/features/addresses/domain/entities/customer-address.entity";
import type { CustomerAddressInput } from "@/features/addresses/domain/inputs/customer-address.inputs";
import type { IAddressesDataSource } from "@/features/addresses/data/datasources/i-addresses-data-source";
import { mapCustomerAddressModelToEntity } from "@/features/addresses/data/mapper/address-mapper";

export class AddressesRepositoryImpl implements IAddressesRepository {
  constructor(private readonly dataSource: IAddressesDataSource) {}

  async fetchAddresses(customerId: string): Promise<CustomerAddressEntity[]> {
    const records = await this.dataSource.fetchAddresses(customerId);
    return records.map(mapCustomerAddressModelToEntity);
  }

  createAddress(customerId: string, input: CustomerAddressInput): Promise<void> {
    return this.dataSource.createAddress(customerId, input);
  }

  updateAddress(
    customerId: string,
    addressId: string,
    input: CustomerAddressInput,
  ): Promise<void> {
    return this.dataSource.updateAddress(customerId, addressId, input);
  }

  deleteAddress(customerId: string, addressId: string): Promise<void> {
    return this.dataSource.deleteAddress(customerId, addressId);
  }

  setDefault(customerId: string, addressId: string): Promise<void> {
    return this.dataSource.setDefault(customerId, addressId);
  }
}
