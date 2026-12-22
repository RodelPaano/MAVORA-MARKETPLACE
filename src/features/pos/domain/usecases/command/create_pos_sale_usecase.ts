import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";

import type { PosSaleEntity } from "../../entities/pos.entity";
import type {
  PosCreateSaleInput,
  PosSaleItemInput,
} from "../../inputs/pos.inputs";
import type { IPosRepository } from "../../repositories/i_pos_repository";

const PAYMENT_METHODS = ["cash", "gcash", "maya", "card"] as const;

export class CreatePosSaleUseCase {
  constructor(private readonly posRepository: IPosRepository) {}

  async execute(input: PosCreateSaleInput): Promise<PosSaleEntity> {
    if (!isUuid(input.branchId)) {
      throw ValidationError("Choose a valid branch first.");
    }
    if (!isUuid(input.clientSaleId)) {
      throw ValidationError("Invalid sale reference.");
    }
    if (!input.items.length) {
      throw ValidationError("Scan at least one product before saving.");
    }
    if (
      !(PAYMENT_METHODS as readonly string[]).includes(input.paymentMethod)
    ) {
      throw ValidationError("Choose a valid payment method.");
    }

    const items: PosSaleItemInput[] = input.items.map((item) => {
      if (!isUuid(item.branchProductId)) {
        throw ValidationError("Invalid product in the sale.");
      }
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        throw ValidationError(
          "Quantity must be a whole number greater than zero.",
        );
      }
      if (
        !Number.isFinite(item.unitPrice) ||
        item.unitPrice <= 0 ||
        item.unitPrice > 99999999.99
      ) {
        throw ValidationError("Enter a valid selling price for every item.");
      }
      return {
        branchProductId: item.branchProductId,
        quantity: item.quantity,
        unitPrice: Math.round(item.unitPrice * 100) / 100,
      };
    });

    const subtotal =
      Math.round(
        items.reduce(
          (sum, item) => sum + item.unitPrice * item.quantity,
          0,
        ) * 100,
      ) / 100;
    const discount = Math.round((input.discount ?? 0) * 100) / 100;
    if (!Number.isFinite(discount) || discount < 0 || discount > subtotal) {
      throw ValidationError("Invalid discount.");
    }
    if (
      !Number.isFinite(input.amountReceived) ||
      input.amountReceived < subtotal - discount
    ) {
      throw ValidationError("Amount received is less than the total.");
    }

    return this.posRepository.createSale({
      branchId: input.branchId,
      clientSaleId: input.clientSaleId,
      items,
      amountReceived: Math.round(input.amountReceived * 100) / 100,
      paymentMethod: input.paymentMethod,
      discount,
    });
  }
}
