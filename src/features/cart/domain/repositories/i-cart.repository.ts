import type { CustomerCartEntity } from "../entities/cart.entity";
import type {
  AddCartItemInput,
  UpdateCartItemInput,
} from "../inputs/cart.inputs";

export interface ICartRepository {
  fetchCustomerCarts(customerId: string): Promise<CustomerCartEntity[]>;
  addCustomerCartItem(input: AddCartItemInput): Promise<void>;
  updateCustomerCartItemQuantity(input: UpdateCartItemInput): Promise<void>;
  deleteCustomerCartItem(itemId: string): Promise<void>;
}
