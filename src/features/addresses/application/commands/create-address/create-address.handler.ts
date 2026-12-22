import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type { CreateAddressUseCase } from "@/features/addresses/domain/usecases/address-usecases";
import type { CreateAddressCommand } from "./create-address.command";

export class CreateAddressHandler implements ICommandHandler<CreateAddressCommand, void> {
  constructor(private readonly useCase: CreateAddressUseCase) {}

  handle(command: CreateAddressCommand): Promise<void> {
    return this.useCase.execute(command.customerId, command.input);
  }
}
