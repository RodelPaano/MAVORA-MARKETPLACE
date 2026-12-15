import type {
  AddCartItemInput,
} from "../inputs/cart.inputs";
import type { ICartRepository } from "../repositories/i-cart.repository";

export class AddCartItemUseCase {
  constructor(private readonly repository: ICartRepository) {}

  execute(input: AddCartItemInput): Promise<void> {
    return this.repository.addCustomerCartItem(input);
  }
}
