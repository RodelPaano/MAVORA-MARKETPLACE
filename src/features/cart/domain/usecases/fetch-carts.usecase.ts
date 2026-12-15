import type { ICartRepository } from "../repositories/i-cart.repository";

export class FetchCartsUseCase {
  constructor(private readonly repository: ICartRepository) {}

  execute(customerId: string) {
    return this.repository.fetchCustomerCarts(customerId);
  }
}
