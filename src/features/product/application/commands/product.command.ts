import type { ICommand } from "@/core/cqrs/command/i_command";
import type { AddProductToCartInput } from "@/features/product/domain/inputs/product_inputs";
import type { ProductDetailsEntity } from "@/features/product/domain/entities/product_entity";
import type { AddProductToCartResult } from "@/features/product/domain/usecases/command/add_product_to_cart_usecase";

export class AddProductToCartCommand
  implements ICommand<AddProductToCartResult>
{
  readonly __resultType?: AddProductToCartResult;
  constructor(
    readonly input: AddProductToCartInput,
    readonly product?: ProductDetailsEntity | null,
  ) {}
}
