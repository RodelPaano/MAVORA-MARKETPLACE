import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type { UpdateCartItemInput } from "../inputs/cart.inputs";
import type { ICartRepository } from "../repositories/i-cart.repository";

export class UpdateCartItemUseCase {
  constructor(private readonly repository: ICartRepository) {}

  execute(input: UpdateCartItemInput): Promise<void> {
    if (!isUuid(input.itemId)) throw ValidationError("Invalid cart item.");
    if (!Number.isInteger(input.quantity) || input.quantity < 1) {
      throw ValidationError("Quantity must be at least 1.");
    }
    return this.repository.updateCustomerCartItemQuantity(input);
  }
}
