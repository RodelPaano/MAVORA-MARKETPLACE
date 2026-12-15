import type { ICartRepository } from "../repositories/i-cart.repository";

export class DeleteCartItemUseCase {
  constructor(private readonly repository: ICartRepository) {}

  execute(itemId: string): Promise<void> {
    return this.repository.deleteCustomerCartItem(itemId);
  }
}
