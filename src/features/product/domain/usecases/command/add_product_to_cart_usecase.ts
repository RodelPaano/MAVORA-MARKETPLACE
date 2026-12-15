import { ValidationError } from '@/core/errors/app-error';

import type { ProductDetailsEntity } from '../../entities/product_entity';
import type {
  AddProductToCartInput,
  SelectedProductOptionInput,
} from '../../inputs/product_inputs';
import type { IProductRepository } from '../../repositories/i_product_repository';

export type AddProductToCartResult = {
  unitPrice: number;
  totalPrice: number;
  variantName: string | null;
};

/**
 * Business logic and validation for adding a product to the cart.
 *
 * Checks, in order:
 *  1. Customer, branch and product are present.
 *  2. Quantity is a positive whole number.
 *  3. If the product has variants, a valid active variant is chosen and has
 *     enough stock.
 *  4. Every required option group has a choice, and each choice belongs to its
 *     group. Single-choice groups accept only one value.
 *  5. Final unit price = variant/base price + option price adjustments.
 *
 * Only after all checks pass does it call the repository.
 */
export class AddProductToCartUseCase {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(
    input: AddProductToCartInput,
    product?: ProductDetailsEntity | null,
  ): Promise<AddProductToCartResult> {
    if (!input.customerId) {
      throw ValidationError('Please sign in to add items to your cart.');
    }
    if (!input.branchId) throw ValidationError('Choose a branch first.');
    if (!input.productId) throw ValidationError('Product is missing.');

    const quantity = Math.floor(input.quantity);
    if (!Number.isFinite(quantity) || quantity < 1) {
      throw ValidationError('Quantity must be at least 1.');
    }

    const details = product ?? (await this.productRepository.getProductDetails(input.productId));
    if (!details) throw ValidationError('This product is no longer available.');

    const offers = details.offers;
    let unitPrice = offers.length
      ? Math.min(...offers.map((offer) => offer.selling_price))
      : details.product.price ?? 0;
    let stock = offers.length
      ? Math.max(...offers.map((offer) => offer.stock))
      : 0;
    let variantId = input.variantId ?? null;
    let variantName: string | null = null;

    if (details.variants.length > 0) {
      if (!variantId) throw ValidationError('Please choose a size or variant.');

      const variant = details.variants.find((item) => item.id === variantId);
      if (!variant) throw ValidationError('That variant is not available.');
      if (!variant.isActive) throw ValidationError('That variant is not available.');
      if (variant.stock < quantity) {
        throw ValidationError(
          `Only ${variant.stock} left for ${variant.name}.`,
        );
      }

      unitPrice = variant.price;
      stock = variant.stock;
      variantName = variant.name;
    }

    const selectedOptions: SelectedProductOptionInput[] =
      input.selectedOptions ?? [];
    const groupById = new Map(
      details.optionGroups.map((group) => [group.id, group]),
    );
    const valueOwner = new Map<
      string,
      { groupId: string; priceAdjustment: number }
    >();
    for (const group of details.optionGroups) {
      for (const value of group.values) {
        valueOwner.set(value.id, {
          groupId: group.id,
          priceAdjustment: value.priceAdjustment,
        });
      }
    }

    let priceAdjustment = 0;
    for (const selection of selectedOptions) {
      const group = groupById.get(selection.groupId);
      if (!group) {
        throw ValidationError('One of the selected options is not valid.');
      }

      const valueIds = selection.valueIds ?? [];
      if (!group.allowMultiple && valueIds.length > 1) {
        throw ValidationError(`Choose only one ${group.name.toLowerCase()}.`);
      }

      for (const valueId of valueIds) {
        const owner = valueOwner.get(valueId);
        if (!owner || owner.groupId !== group.id) {
          throw ValidationError(`Invalid choice for ${group.name}.`);
        }
        priceAdjustment += owner.priceAdjustment;
      }
    }

    for (const group of details.optionGroups) {
      if (!group.isRequired) continue;
      const selection = selectedOptions.find(
        (item) => item.groupId === group.id,
      );
      if (!selection || !selection.valueIds || selection.valueIds.length === 0) {
        throw ValidationError(`Please choose ${group.name.toLowerCase()}.`);
      }
    }

    unitPrice += priceAdjustment;
    if (stock < quantity) {
      throw ValidationError('Not enough stock for that quantity.');
    }

    await this.productRepository.addProductToCart({
      ...input,
      quantity,
      variantId,
      selectedOptions,
    });

    return {
      unitPrice,
      totalPrice: unitPrice * quantity,
      variantName,
    };
  }
}
