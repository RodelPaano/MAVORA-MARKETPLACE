import type {
  PosProductLookupEntity,
  PosSaleEntity,
} from "../entities/pos.entity";
import type {
  PosBarcodeLookupInput,
  PosCreateSaleInput,
  PosQuickAddProductInput,
} from "../inputs/pos.inputs";

export interface IPosRepository {
  lookupBarcode(
    input: PosBarcodeLookupInput,
  ): Promise<PosProductLookupEntity | null>;

  quickAddProduct(
    input: PosQuickAddProductInput,
  ): Promise<PosProductLookupEntity>;

  createSale(input: PosCreateSaleInput): Promise<PosSaleEntity>;
}
