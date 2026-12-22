import { AddressesDataSource } from "@/features/addresses/data/datasources/addresses-data-source";
import { AddressesRepositoryImpl } from "@/features/addresses/data/repositories/addresses.repository.impl";
import type { CustomerAddressEntity } from "@/features/addresses/domain/entities/customer-address.entity";
import type { CustomerAddressInput } from "@/features/addresses/domain/inputs/customer-address.inputs";
import {
  CreateAddressUseCase,
  DeleteAddressUseCase,
  FetchAddressesUseCase,
  SetDefaultAddressUseCase,
  UpdateAddressUseCase,
} from "@/features/addresses/domain/usecases/address-usecases";

export type { CustomerAddressInput } from "@/features/addresses/domain/inputs/customer-address.inputs";
export type CustomerAddressRecord = CustomerAddressEntity;

const repository = new AddressesRepositoryImpl(new AddressesDataSource());
const fetchAddresses = new FetchAddressesUseCase(repository);
const createAddress = new CreateAddressUseCase(repository);
const updateAddress = new UpdateAddressUseCase(repository);
const deleteAddress = new DeleteAddressUseCase(repository);
const setDefaultAddress = new SetDefaultAddressUseCase(repository);

export function fetchCustomerAddresses(
  customerId: string,
): Promise<CustomerAddressRecord[]> {
  return fetchAddresses.execute(customerId);
}

export function createCustomerAddress(
  customerId: string,
  input: CustomerAddressInput,
): Promise<void> {
  return createAddress.execute(customerId, input);
}

export function updateCustomerAddress(
  customerId: string,
  addressId: string,
  input: CustomerAddressInput,
): Promise<void> {
  return updateAddress.execute(customerId, addressId, input);
}

export function deleteCustomerAddress(
  customerId: string,
  addressId: string,
): Promise<void> {
  return deleteAddress.execute(customerId, addressId);
}

export function setDefaultCustomerAddress(
  customerId: string,
  addressId: string,
): Promise<void> {
  return setDefaultAddress.execute(customerId, addressId);
}
