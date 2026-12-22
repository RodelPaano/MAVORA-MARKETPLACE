import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type { AddCartItemInput } from "../inputs/cart.inputs";
import type { ICartRepository } from "../repositories/i-cart.repository";

export class AddCartItemUseCase {
  constructor(private readonly repository: ICartRepository) {}

  execute(input: AddCartItemInput): Promise<void> {
    if (!isUuid(input.customerId)) throw ValidationError("Invalid customer account.");
    if (!isUuid(input.branchId)) throw ValidationError("Choose a branch first.");
    if (!isUuid(input.productId)) throw ValidationError("Product is missing.");
    if (!Number.isInteger(input.quantity) || input.quantity < 1) {
      throw ValidationError("Quantity must be at least 1.");
    }
    return this.repository.addCustomerCartItem(input);
  }
}
