import type { ICheckoutDataSource } from "@/features/cart/data/datasources/i-checkout-data-source";
import { mapCheckoutDetailsModelToEntity } from "@/features/cart/data/mapper/checkout-entity-mapper";
import type { CheckoutDetailsEntity } from "@/features/cart/domain/entities/checkout.entity";
import type {
  FetchCheckoutDetailsInput,
  PlaceCustomerOrderInput,
} from "@/features/cart/domain/inputs/checkout.inputs";
import type { ICheckoutRepository } from "@/features/cart/domain/repositories/i-checkout.repository";

export class CheckoutRepositoryImpl implements ICheckoutRepository {
  constructor(private readonly dataSource: ICheckoutDataSource) {}

  async fetchDetails(
    input: FetchCheckoutDetailsInput,
  ): Promise<CheckoutDetailsEntity> {
    const model = await this.dataSource.fetchDetails(
      input.customerId,
      input.branchId,
      input.buyNowItem,
      input.selectedCartItemIds,
    );
    return mapCheckoutDetailsModelToEntity(model);
  }

  placeOrder(input: PlaceCustomerOrderInput): Promise<string> {
    return this.dataSource.placeOrder(input);
  }
}
