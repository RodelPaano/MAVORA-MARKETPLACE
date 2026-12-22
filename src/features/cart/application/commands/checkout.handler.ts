import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type { PlaceCustomerOrderUseCase } from "@/features/cart/domain/usecases/checkout-usecases";
import type { PlaceCustomerOrderCommand } from "./checkout.command";

export class PlaceCustomerOrderHandler
  implements ICommandHandler<PlaceCustomerOrderCommand, string>
{
  constructor(private readonly useCase: PlaceCustomerOrderUseCase) {}
  handle(command: PlaceCustomerOrderCommand): Promise<string> {
    return this.useCase.execute(command.input);
  }
}
