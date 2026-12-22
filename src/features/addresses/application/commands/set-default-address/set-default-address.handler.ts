import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type { SetDefaultAddressUseCase } from "@/features/addresses/domain/usecases/address-usecases";
import type { SetDefaultAddressCommand } from "./set-default-address.command";

export class SetDefaultAddressHandler
  implements ICommandHandler<SetDefaultAddressCommand, void>
{
  constructor(private readonly useCase: SetDefaultAddressUseCase) {}

  handle(command: SetDefaultAddressCommand): Promise<void> {
    return this.useCase.execute(command.customerId, command.addressId);
  }
}
