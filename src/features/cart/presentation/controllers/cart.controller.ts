import { CartItemDataSourceImpl } from "@/features/cart/data/datasources/cart-item-data-source.impl";
import type {
  CustomerCart,
  CustomerCartItem,
} from "@/features/cart/data/models/cart-item-model";
import { CartRepositoryImpl } from "@/features/cart/data/repositories/cart.repository.impl";
import type { CustomerCartEntity } from "@/features/cart/domain/entities/cart.entity";
import { AddCartItemUseCase } from "@/features/cart/domain/usecases/add-cart-item.usecase";
import { DeleteCartItemUseCase } from "@/features/cart/domain/usecases/delete-cart-item.usecase";
import { FetchCartsUseCase } from "@/features/cart/domain/usecases/fetch-carts.usecase";
import { UpdateCartItemUseCase } from "@/features/cart/domain/usecases/update-cart-item.usecase";

export * from "@/features/cart/presentation/controllers/checkout.controller";
export type { CustomerCart, CustomerCartItem } from "@/features/cart/data/models/cart-item-model";

const repository = new CartRepositoryImpl(new CartItemDataSourceImpl());
const fetchCarts = new FetchCartsUseCase(repository);
const addCartItem = new AddCartItemUseCase(repository);
const updateCartItem = new UpdateCartItemUseCase(repository);
const deleteCartItem = new DeleteCartItemUseCase(repository);

function mapCartForPresentation(cart: CustomerCartEntity): CustomerCart {
  return {
    id: cart.id,
    branchId: cart.branchId,
    branchName: cart.branchName,
    businessName: cart.businessName,
    cartItems: cart.items,
  };
}

export async function fetchCustomerCarts(customerId: string): Promise<CustomerCart[]> {
  const carts = await fetchCarts.execute(customerId);
  return carts.map(mapCartForPresentation);
}

export function addCustomerCartItem(
  customerId: string,
  branchId: string,
  productId: string,
  quantity: number,
): Promise<void> {
  return addCartItem.execute({ customerId, branchId, productId, quantity });
}

export function updateCustomerCartItem(itemId: string, quantity: number): Promise<void> {
  return updateCartItem.execute({ itemId, quantity });
}

export function removeCustomerCartItem(itemId: string): Promise<void> {
  return deleteCartItem.execute(itemId);
}
