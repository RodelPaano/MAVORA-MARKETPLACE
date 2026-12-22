import { RateLimitExceededError, ValidationError } from "@/core/errors/app-error";
import { AppRateLimits } from "@/core/network/rate-limiter";
import { isUuid } from "@/core/utils/is-uuid";
import type { CustomerAddressEntity } from "../entities/customer-address.entity";
import type { CustomerAddressInput } from "../inputs/customer-address.inputs";
import type { IAddressesRepository } from "../repositories/i-addresses.repository";

function validateAddressInput(input: CustomerAddressInput): CustomerAddressInput {
  const label = input.label.trim();
  const address = input.address.trim();
  if (!label) throw ValidationError("Enter a label such as Home or Work.");
  if (!address) throw ValidationError("Enter the street address.");
  if ((input.latitude === null) !== (input.longitude === null)) {
    throw ValidationError("Enter both latitude and longitude, or leave both empty.");
  }
  if (input.latitude !== null && (input.latitude < -90 || input.latitude > 90)) {
    throw ValidationError("Latitude must be between -90 and 90.");
  }
  if (input.longitude !== null && (input.longitude < -180 || input.longitude > 180)) {
    throw ValidationError("Longitude must be between -180 and 180.");
  }
  return {
    ...input,
    label,
    address,
    barangay: input.barangay?.trim() || null,
    municipality: input.municipality?.trim() || null,
    province: input.province?.trim() || null,
  };
}

function assertCustomer(customerId: string): void {
  if (!isUuid(customerId)) throw ValidationError("Invalid customer account.");
}

function assertRateLimit(customerId: string): void {
  if (!AppRateLimits.sensitiveActions.tryRegister(`address:${customerId}`)) {
    throw RateLimitExceededError();
  }
}

export class FetchAddressesUseCase {
  constructor(private readonly repository: IAddressesRepository) {}

  execute(customerId: string): Promise<CustomerAddressEntity[]> {
    assertCustomer(customerId);
    return this.repository.fetchAddresses(customerId);
  }
}

export class CreateAddressUseCase {
  constructor(private readonly repository: IAddressesRepository) {}

  async execute(customerId: string, input: CustomerAddressInput): Promise<void> {
    assertCustomer(customerId);
    assertRateLimit(customerId);
    await this.repository.createAddress(customerId, validateAddressInput(input));
  }
}

export class UpdateAddressUseCase {
  constructor(private readonly repository: IAddressesRepository) {}

  async execute(
    customerId: string,
    addressId: string,
    input: CustomerAddressInput,
  ): Promise<void> {
    assertCustomer(customerId);
    if (!isUuid(addressId)) throw ValidationError("Invalid address.");
    assertRateLimit(customerId);
    await this.repository.updateAddress(
      customerId,
      addressId,
      validateAddressInput(input),
    );
  }
}

export class DeleteAddressUseCase {
  constructor(private readonly repository: IAddressesRepository) {}

  async execute(customerId: string, addressId: string): Promise<void> {
    assertCustomer(customerId);
    if (!isUuid(addressId)) throw ValidationError("Invalid address.");
    assertRateLimit(customerId);
    await this.repository.deleteAddress(customerId, addressId);
  }
}

export class SetDefaultAddressUseCase {
  constructor(private readonly repository: IAddressesRepository) {}

  async execute(customerId: string, addressId: string): Promise<void> {
    assertCustomer(customerId);
    if (!isUuid(addressId)) throw ValidationError("Invalid address.");
    assertRateLimit(customerId);
    await this.repository.setDefault(customerId, addressId);
  }
}
