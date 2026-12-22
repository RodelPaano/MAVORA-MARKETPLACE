import { AppRpc } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { guardedRpc } from "@/core/services/supabase-service";

import type {
  PosCreateSaleRequestDto,
  PosLookupBarcodeRequestDto,
  PosQuickAddRequestDto,
} from "../dto/requests/pos-request.dto";
import type {
  PosProductLookupDto,
  PosSaleDto,
} from "../dto/responses/pos-dto";
import {
  mapPosProductDtoToModel,
  mapPosSaleDtoToModel,
} from "../mapper/pos-mapper";
import type {
  PosProductLookupModel,
  PosSaleModel,
} from "../models/pos.model";
import type { IPosDataSource } from "./i_pos_data_source";

function firstRow<T>(data: T | T[] | null): T | null {
  if (!data) return null;
  return Array.isArray(data) ? data[0] ?? null : data;
}

/**
 * Supabase implementation of the POS data source.
 * All checks (membership, plan feature, barcode ownership, stock, price,
 * idempotency) run in Postgres RPCs.
 */
export class PosDataSourceImpl implements IPosDataSource {
  async lookupBarcode(
    request: PosLookupBarcodeRequestDto,
  ): Promise<PosProductLookupModel | null> {
    try {
      const { data, error } = await guardedRpc(AppRpc.posLookupBarcode, request);
      if (error) throw error;
      const row = firstRow(
        data as PosProductLookupDto | PosProductLookupDto[] | null,
      );
      return row ? mapPosProductDtoToModel(row) : null;
    } catch (error) {
      throw mapError(error);
    }
  }

  async quickAddProduct(
    request: PosQuickAddRequestDto,
  ): Promise<PosProductLookupModel> {
    try {
      const { data, error } = await guardedRpc(
        AppRpc.posQuickAddProduct,
        request,
      );
      if (error) throw error;
      const row = firstRow(
        data as PosProductLookupDto | PosProductLookupDto[] | null,
      );
      if (!row) throw new Error("The new product could not be added.");
      return mapPosProductDtoToModel(row);
    } catch (error) {
      throw mapError(error);
    }
  }

  async createSale(request: PosCreateSaleRequestDto): Promise<PosSaleModel> {
    try {
      const { data, error } = await guardedRpc(AppRpc.posCreateSale, request);
      if (error) throw error;
      const row = firstRow(data as PosSaleDto | PosSaleDto[] | null);
      if (!row) throw new Error("The sale could not be saved.");
      return mapPosSaleDtoToModel(row);
    } catch (error) {
      throw mapError(error);
    }
  }
}
