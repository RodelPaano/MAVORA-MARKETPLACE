import type { ICommand } from "@/core/cqrs/command/i_command";

export class DeleteAddressCommand implements ICommand<void> {
  readonly __resultType?: void;

  constructor(
    readonly customerId: string,
    readonly addressId: string,
  ) {}
}
