import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type {
  AddProductToCartResult,
  AddProductToCartUseCase,
} from "@/features/product/domain/usecases/command/add_product_to_cart_usecase";
import type { AddProductToCartCommand } from "./product.command";

export class AddProductToCartHandler
  implements ICommandHandler<AddProductToCartCommand, AddProductToCartResult>
{
  constructor(private readonly useCase: AddProductToCartUseCase) {}
  handle(command: AddProductToCartCommand): Promise<AddProductToCartResult> {
    return this.useCase.execute(command.input, command.product);
  }
}
