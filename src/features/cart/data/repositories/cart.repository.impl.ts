import type { CustomerCartEntity } from "@/features/cart/domain/entities/cart.entity";
import type {
  AddCartItemInput,
  UpdateCartItemInput,
} from "@/features/cart/domain/inputs/cart.inputs";
import type { ICartRepository } from "@/features/cart/domain/repositories/i-cart.repository";
import type { ICartItemDataSource } from "../datasources/I-cart-item-data-source";
import {
  mapCustomerCartModelToEntity,
  mapCustomerCartRecordToModel,
} from "../mapper/cart-item-mapper";

export class CartRepositoryImpl implements ICartRepository {
  constructor(private readonly dataSource: ICartItemDataSource) {}

  async fetchCustomerCarts(
    customerId: string,
  ): Promise<CustomerCartEntity[]> {
    const records = await this.dataSource.fetchCustomerCarts(customerId);
    return records.map((record) =>
      mapCustomerCartModelToEntity(mapCustomerCartRecordToModel(record)),
    );
  }

  async addCustomerCartItem(input: AddCartItemInput): Promise<void> {
    await this.dataSource.addCustomerCartItem({
      customerId: input.customerId,
      branchId: input.branchId,
      productId: input.productId,
      quantity: input.quantity,
    });
  }

  async updateCustomerCartItemQuantity(
    input: UpdateCartItemInput,
  ): Promise<void> {
    await this.dataSource.updateCustomerCartItemQuantity({
      itemId: input.itemId,
      quantity: input.quantity,
    });
  }

  async deleteCustomerCartItem(itemId: string): Promise<void> {
    await this.dataSource.deleteCustomerCartItem(itemId);
  }
}
