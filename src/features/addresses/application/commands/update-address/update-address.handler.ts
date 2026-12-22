import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type { UpdateAddressUseCase } from "@/features/addresses/domain/usecases/address-usecases";
import type { UpdateAddressCommand } from "./update-address.command";

export class UpdateAddressHandler implements ICommandHandler<UpdateAddressCommand, void> {
  constructor(private readonly useCase: UpdateAddressUseCase) {}

  handle(command: UpdateAddressCommand): Promise<void> {
    return this.useCase.execute(command.customerId, command.addressId, command.input);
  }
}
