import type {
  PosProductLookupEntity,
  PosSaleEntity,
} from "../../domain/entities/pos.entity";
import type {
  PosProductLookupDto,
  PosSaleDto,
} from "../dto/responses/pos-dto";
import type {
  PosProductLookupModel,
  PosSaleModel,
} from "../models/pos.model";

export function mapPosProductDtoToModel(
  dto: PosProductLookupDto,
): PosProductLookupModel {
  return {
    branchProductId: dto.branch_product_id,
    productId: dto.product_id,
    productName: dto.product_name,
    sellingPrice: Number(dto.selling_price),
    stock: Number(dto.stock ?? 0),
  };
}

export function mapPosSaleDtoToModel(dto: PosSaleDto): PosSaleModel {
  return {
    id: dto.id,
    receiptNumber: String(dto.receipt_number ?? ""),
    subtotal: Number(dto.subtotal),
    discount: Number(dto.discount),
    total: Number(dto.total),
    paymentMethod: dto.payment_method,
    amountReceived: Number(dto.amount_received),
    changeDue: Number(dto.change_due),
    soldAt: dto.sold_at,
    status: dto.status,
  };
}

export function mapPosProductModelToEntity(
  model: PosProductLookupModel,
): PosProductLookupEntity {
  return {
    branchProductId: model.branchProductId,
    productId: model.productId,
    productName: model.productName,
    sellingPrice: model.sellingPrice,
    stock: model.stock,
  };
}

export function mapPosSaleModelToEntity(model: PosSaleModel): PosSaleEntity {
  return {
    id: model.id,
    receiptNumber: model.receiptNumber,
    subtotal: model.subtotal,
    discount: model.discount,
    total: model.total,
    paymentMethod: model.paymentMethod,
    amountReceived: model.amountReceived,
    changeDue: model.changeDue,
    soldAt: model.soldAt,
    status: model.status,
  };
}
