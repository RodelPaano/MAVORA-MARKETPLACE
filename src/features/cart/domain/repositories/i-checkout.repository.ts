import type { CheckoutDetailsEntity } from "../entities/checkout.entity";
import type {
  FetchCheckoutDetailsInput,
  PlaceCustomerOrderInput,
} from "../inputs/checkout.inputs";

export interface ICheckoutRepository {
  fetchDetails(input: FetchCheckoutDetailsInput): Promise<CheckoutDetailsEntity>;
  placeOrder(input: PlaceCustomerOrderInput): Promise<string>;
}
