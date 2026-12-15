import type { PlaceCustomerOrderRequestDto } from "@/features/cart/data/dto/requests/place-customer-order-request.dto";
import type { CustomerCartItemModel } from "@/features/cart/data/models/cart-item-model";
import type { CheckoutDetailsModel } from "@/features/cart/data/models/checkout-model";

/** Checkout details and order placement contract. */
export interface ICheckoutDataSource {
  fetchDetails(
    customerId: string,
    branchId: string,
    buyNowItem?: CustomerCartItemModel,
    selectedCartItemIds?: string[],
  ): Promise<CheckoutDetailsModel>;
  placeOrder(request: PlaceCustomerOrderRequestDto): Promise<string>;
}
