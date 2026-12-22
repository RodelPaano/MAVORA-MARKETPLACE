import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";

import type { PosProductLookupEntity } from "../../entities/pos.entity";
import type { PosBarcodeLookupInput } from "../../inputs/pos.inputs";
import type { IPosRepository } from "../../repositories/i_pos_repository";

export class LookupPosBarcodeUseCase {
  constructor(private readonly posRepository: IPosRepository) {}

  async execute(
    input: PosBarcodeLookupInput,
  ): Promise<PosProductLookupEntity | null> {
    if (!isUuid(input.branchId)) {
      throw ValidationError("Choose a valid branch first.");
    }
    const barcode = input.barcode.trim();
    if (!barcode) throw ValidationError("Scan or type a barcode.");
    if (barcode.length > 64) throw ValidationError("Barcode is too long.");

    return this.posRepository.lookupBarcode({
      branchId: input.branchId,
      barcode,
    });
  }
}
