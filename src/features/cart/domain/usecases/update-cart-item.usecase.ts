import type {
  UpdateCartItemInput,
} from "../inputs/cart.inputs";
import type { ICartRepository } from "../repositories/i-cart.repository";

export class UpdateCartItemUseCase {
  constructor(private readonly repository: ICartRepository) {}

  execute(input: UpdateCartItemInput): Promise<void> {
    return this.repository.updateCustomerCartItemQuantity(input);
  }
}
