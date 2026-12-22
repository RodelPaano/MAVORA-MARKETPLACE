import type {
  PosProductLookupEntity,
  PosSaleEntity,
} from "../../domain/entities/pos.entity";
import type {
  PosBarcodeLookupInput,
  PosCreateSaleInput,
  PosQuickAddProductInput,
} from "../../domain/inputs/pos.inputs";
import type { IPosRepository } from "../../domain/repositories/i_pos_repository";
import type {
  PosCreateSaleRequestDto,
  PosLookupBarcodeRequestDto,
  PosQuickAddRequestDto,
} from "../dto/requests/pos-request.dto";
import {
  mapPosProductModelToEntity,
  mapPosSaleModelToEntity,
} from "../mapper/pos-mapper";
import type { IPosDataSource } from "../datasources/i_pos_data_source";

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export class PosRepositoryImpl implements IPosRepository {
  constructor(private readonly dataSource: IPosDataSource) {}

  async lookupBarcode(
    input: PosBarcodeLookupInput,
  ): Promise<PosProductLookupEntity | null> {
    const request: PosLookupBarcodeRequestDto = {
      p_branch_id: input.branchId,
      p_code: input.barcode,
    };
    const model = await this.dataSource.lookupBarcode(request);
    return model ? mapPosProductModelToEntity(model) : null;
  }

  async quickAddProduct(
    input: PosQuickAddProductInput,
  ): Promise<PosProductLookupEntity> {
    const request: PosQuickAddRequestDto = {
      p_branch_id: input.branchId,
      p_barcode: input.barcode,
      p_name: input.name,
      p_selling_price: roundMoney(input.sellingPrice),
      p_stock: input.stock,
    };
    const model = await this.dataSource.quickAddProduct(request);
    return mapPosProductModelToEntity(model);
  }

  async createSale(input: PosCreateSaleInput): Promise<PosSaleEntity> {
    const request: PosCreateSaleRequestDto = {
      p_branch_id: input.branchId,
      p_client_sale_id: input.clientSaleId,
      p_items: input.items.map((item) => ({
        branch_product_id: item.branchProductId,
        quantity: item.quantity,
        unit_price: roundMoney(item.unitPrice),
      })),
      p_amount_received: roundMoney(input.amountReceived),
      p_payment_method: input.paymentMethod,
      p_discount: roundMoney(input.discount ?? 0),
      p_sold_at: null,
    };
    const model = await this.dataSource.createSale(request);
    return mapPosSaleModelToEntity(model);
  }
}
