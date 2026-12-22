import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type { DeleteAddressUseCase } from "@/features/addresses/domain/usecases/address-usecases";
import type { DeleteAddressCommand } from "./delete-address.command";

export class DeleteAddressHandler implements ICommandHandler<DeleteAddressCommand, void> {
  constructor(private readonly useCase: DeleteAddressUseCase) {}

  handle(command: DeleteAddressCommand): Promise<void> {
    return this.useCase.execute(command.customerId, command.addressId);
  }
}
