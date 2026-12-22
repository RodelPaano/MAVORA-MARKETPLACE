import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type { CustomerCartEntity } from "../entities/cart.entity";
import type { ICartRepository } from "../repositories/i-cart.repository";

export class FetchCartsUseCase {
  constructor(private readonly repository: ICartRepository) {}

  execute(customerId: string): Promise<CustomerCartEntity[]> {
    if (!isUuid(customerId)) throw ValidationError("Invalid customer account.");
    return this.repository.fetchCustomerCarts(customerId);
  }
}
