import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type { ICartRepository } from "../repositories/i-cart.repository";

export class DeleteCartItemUseCase {
  constructor(private readonly repository: ICartRepository) {}

  execute(itemId: string): Promise<void> {
    if (!isUuid(itemId)) throw ValidationError("Invalid cart item.");
    return this.repository.deleteCustomerCartItem(itemId);
  }
}
