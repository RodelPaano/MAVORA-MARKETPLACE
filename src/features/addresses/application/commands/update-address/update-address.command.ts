import type { ICommand } from "@/core/cqrs/command/i_command";
import type { CustomerAddressInput } from "@/features/addresses/domain/inputs/customer-address.inputs";

export class UpdateAddressCommand implements ICommand<void> {
  readonly __resultType?: void;

  constructor(
    readonly customerId: string,
    readonly addressId: string,
    readonly input: CustomerAddressInput,
  ) {}
}
