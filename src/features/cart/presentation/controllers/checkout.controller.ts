import { CheckoutDataSource } from "@/features/cart/data/datasources/checkout-data-source";
import { CheckoutRepositoryImpl } from "@/features/cart/data/repositories/checkout.repository.impl";
import { mapCheckoutDetailsEntityToModel } from "@/features/cart/data/mapper/checkout-entity-mapper";
import type {
  CheckoutDetailsModel,
  CheckoutWalletModel,
  CheckoutAddressModel,
} from "@/features/cart/data/models/checkout-model";
import type { CustomerCartItemModel } from "@/features/cart/data/models/cart-item-model";
import type { PlaceCustomerOrderInput } from "@/features/cart/domain/inputs/checkout.inputs";
import {
  FetchCheckoutDetailsUseCase,
  PlaceCustomerOrderUseCase,
} from "@/features/cart/domain/usecases/checkout-usecases";

export type {
  CheckoutAddressModel,
  CheckoutDetailsModel,
  CheckoutWalletModel,
} from "@/features/cart/data/models/checkout-model";
export type { CustomerCartItemModel } from "@/features/cart/data/models/cart-item-model";
export type CheckoutAddress = CheckoutAddressModel;
export type CheckoutDetails = CheckoutDetailsModel;

const repository = new CheckoutRepositoryImpl(new CheckoutDataSource());
const fetchDetails = new FetchCheckoutDetailsUseCase(repository);
const placeOrder = new PlaceCustomerOrderUseCase(repository);

export async function fetchCheckoutDetails(
  customerId: string,
  branchId: string,
  buyNowItem?: CustomerCartItemModel,
  selectedCartItemIds?: string[],
): Promise<CheckoutDetailsModel> {
  const details = await fetchDetails.execute({
    customerId,
    branchId,
    buyNowItem,
    selectedCartItemIds,
  });
  return mapCheckoutDetailsEntityToModel(details);
}

export function placeCustomerOrder(input: PlaceCustomerOrderInput): Promise<string> {
  return placeOrder.execute(input);
}
