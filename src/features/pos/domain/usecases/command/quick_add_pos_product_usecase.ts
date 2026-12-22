import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";

import type { PosProductLookupEntity } from "../../entities/pos.entity";
import type { PosQuickAddProductInput } from "../../inputs/pos.inputs";
import type { IPosRepository } from "../../repositories/i_pos_repository";

export class QuickAddPosProductUseCase {
  constructor(private readonly posRepository: IPosRepository) {}

  async execute(
    input: PosQuickAddProductInput,
  ): Promise<PosProductLookupEntity> {
    if (!isUuid(input.branchId)) {
      throw ValidationError("Choose a valid branch first.");
    }
    const barcode = input.barcode.trim();
    const name = input.name.trim();
    if (!/^[A-Za-z0-9._-]{4,64}$/.test(barcode)) {
      throw ValidationError(
        "Enter a valid barcode (4 to 64 letters or numbers).",
      );
    }
    if (!name || name.length > 150) {
      throw ValidationError("Enter a valid product name.");
    }
    if (!Number.isFinite(input.sellingPrice) || input.sellingPrice <= 0) {
      throw ValidationError("Enter a selling price greater than zero.");
    }
    if (!Number.isInteger(input.stock) || input.stock < 0) {
      throw ValidationError("Stock must be a whole number from 0.");
    }

    return this.posRepository.quickAddProduct({
      branchId: input.branchId,
      barcode,
      name,
      sellingPrice: Math.round(input.sellingPrice * 100) / 100,
      stock: input.stock,
    });
  }
}
