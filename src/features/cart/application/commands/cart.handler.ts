import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type { AddCartItemUseCase } from "@/features/cart/domain/usecases/add-cart-item.usecase";
import type { DeleteCartItemUseCase } from "@/features/cart/domain/usecases/delete-cart-item.usecase";
import type { UpdateCartItemUseCase } from "@/features/cart/domain/usecases/update-cart-item.usecase";
import type {
  AddCartItemCommand,
  DeleteCartItemCommand,
  UpdateCartItemCommand,
} from "./cart.command";

export class AddCartItemHandler implements ICommandHandler<AddCartItemCommand, void> {
  constructor(private readonly useCase: AddCartItemUseCase) {}
  handle(command: AddCartItemCommand): Promise<void> {
    return this.useCase.execute(command.input);
  }
}

export class UpdateCartItemHandler
  implements ICommandHandler<UpdateCartItemCommand, void>
{
  constructor(private readonly useCase: UpdateCartItemUseCase) {}
  handle(command: UpdateCartItemCommand): Promise<void> {
    return this.useCase.execute(command.input);
  }
}

export class DeleteCartItemHandler
  implements ICommandHandler<DeleteCartItemCommand, void>
{
  constructor(private readonly useCase: DeleteCartItemUseCase) {}
  handle(command: DeleteCartItemCommand): Promise<void> {
    return this.useCase.execute(command.itemId);
  }
}
