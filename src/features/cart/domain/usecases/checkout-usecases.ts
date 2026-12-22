import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type { CheckoutDetailsEntity } from "../entities/checkout.entity";
import type {
  FetchCheckoutDetailsInput,
  PlaceCustomerOrderInput,
} from "../inputs/checkout.inputs";
import type { ICheckoutRepository } from "../repositories/i-checkout.repository";

export class FetchCheckoutDetailsUseCase {
  constructor(private readonly repository: ICheckoutRepository) {}

  execute(input: FetchCheckoutDetailsInput): Promise<CheckoutDetailsEntity> {
    if (!isUuid(input.customerId)) throw ValidationError("Invalid customer account.");
    if (!isUuid(input.branchId)) throw ValidationError("Invalid branch.");
    if (input.buyNowItem && input.selectedCartItemIds) {
      throw ValidationError("Buy-now checkout cannot include selected cart items.");
    }
    if (
      input.selectedCartItemIds &&
      (input.selectedCartItemIds.length === 0 ||
        new Set(input.selectedCartItemIds).size !== input.selectedCartItemIds.length)
    ) {
      throw ValidationError("Select at least one unique cart item to continue.");
    }
    return this.repository.fetchDetails(input);
  }
}

export class PlaceCustomerOrderUseCase {
  constructor(private readonly repository: ICheckoutRepository) {}

  async execute(input: PlaceCustomerOrderInput): Promise<string> {
    if (!isUuid(input.customerId)) throw ValidationError("Invalid customer account.");
    if (!isUuid(input.branchId)) throw ValidationError("Invalid branch.");
    if (!input.items.length) throw ValidationError("Your cart is empty.");
    for (const item of input.items) {
      if (!isUuid(item.product_id)) throw ValidationError("Invalid product in cart.");
      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        throw ValidationError("Quantity must be at least 1.");
      }
    }
    if (input.fulfillmentType === "delivery") {
      if (!input.deliveryAddress?.trim()) {
        throw ValidationError("Enter the delivery address.");
      }
      if (
        (input.deliveryLatitude === null || input.deliveryLatitude === undefined) !==
        (input.deliveryLongitude === null || input.deliveryLongitude === undefined)
      ) {
        throw ValidationError("Enter both latitude and longitude, or leave both empty.");
      }
    }
    if (input.paymentMethod === "ewallet") {
      if (!input.paymentMethodId) throw ValidationError("Choose an e-wallet.");
      if (!input.receiptStoragePath?.trim()) {
        throw ValidationError("Upload the payment receipt.");
      }
    }
    return this.repository.placeOrder(input);
  }
}
