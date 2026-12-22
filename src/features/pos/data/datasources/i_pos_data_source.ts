import type {
  PosCreateSaleRequestDto,
  PosLookupBarcodeRequestDto,
  PosQuickAddRequestDto,
} from "../dto/requests/pos-request.dto";
import type {
  PosProductLookupModel,
  PosSaleModel,
} from "../models/pos.model";

/** Contract for POS data operations. No business validation lives here. */
export interface IPosDataSource {
  lookupBarcode(
    request: PosLookupBarcodeRequestDto,
  ): Promise<PosProductLookupModel | null>;

  quickAddProduct(
    request: PosQuickAddRequestDto,
  ): Promise<PosProductLookupModel>;

  createSale(request: PosCreateSaleRequestDto): Promise<PosSaleModel>;
}
