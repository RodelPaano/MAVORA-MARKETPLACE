import { mapError } from "@/core/errors/app-error";
import { posUseCases } from "@/core/di/pos_usecases";

import type {
  PosProductLookupEntity,
  PosSaleEntity,
} from "../../domain/entities/pos.entity";
import type {
  PosBarcodeLookupInput,
  PosCreateSaleInput,
  PosQuickAddProductInput,
} from "../../domain/inputs/pos.inputs";

export type PosControllerResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export class PosController {
  static async lookupBarcode(
    input: PosBarcodeLookupInput,
  ): Promise<PosControllerResult<PosProductLookupEntity | null>> {
    try {
      return {
        success: true,
        data: await posUseCases.lookupBarcode.execute(input),
      };
    } catch (error) {
      return { success: false, error: mapError(error).message };
    }
  }

  static async quickAddProduct(
    input: PosQuickAddProductInput,
  ): Promise<PosControllerResult<PosProductLookupEntity>> {
    try {
      return {
        success: true,
        data: await posUseCases.quickAddProduct.execute(input),
      };
    } catch (error) {
      return { success: false, error: mapError(error).message };
    }
  }

  static async createSale(
    input: PosCreateSaleInput,
  ): Promise<PosControllerResult<PosSaleEntity>> {
    try {
      return {
        success: true,
        data: await posUseCases.createSale.execute(input),
      };
    } catch (error) {
      return { success: false, error: mapError(error).message };
    }
  }
}
