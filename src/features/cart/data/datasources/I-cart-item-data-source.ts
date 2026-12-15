// src/features/cart/data/datasources/I-cart-item-data-source.ts
import type {
  AddCustomerCartItemRequest,
  CustomerCartUpdateRequest,
} from "@/features/cart/data/dto/requests/addCustomerCartItemRequest";
import type { CustomerCartRecordDto } from "@/features/cart/data/dto/customer-cart-record.dto";

export interface ICartItemDataSource {
  addCustomerCartItem(request: AddCustomerCartItemRequest): Promise<void>;
  fetchCustomerCarts(customerId: string): Promise<CustomerCartRecordDto[]>;
  updateCustomerCartItemQuantity(
    request: CustomerCartUpdateRequest,
  ): Promise<void>;
  deleteCustomerCartItem(itemId: string): Promise<void>;
}
