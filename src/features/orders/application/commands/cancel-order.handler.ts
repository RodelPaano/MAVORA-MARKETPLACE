import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type { CancelCustomerOrderUseCase } from "@/features/orders/domain/usecases/customer-order-usecases";
import type { CancelCustomerOrderCommand } from "./cancel-order.command";

export class CancelCustomerOrderHandler
  implements ICommandHandler<CancelCustomerOrderCommand, void>
{
  constructor(private readonly useCase: CancelCustomerOrderUseCase) {}
  handle(command: CancelCustomerOrderCommand): Promise<void> {
    return this.useCase.execute(command.orderId);
  }
}
