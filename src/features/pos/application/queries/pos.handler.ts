import type { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import type { PosProductLookupEntity } from "@/features/pos/domain/entities/pos.entity";
import type { LookupPosBarcodeUseCase } from "@/features/pos/domain/usecases/query/lookup_pos_barcode_usecase";
import type { LookupPosBarcodeQuery } from "./pos.query";

export class LookupPosBarcodeHandler
  implements IQueryHandler<LookupPosBarcodeQuery, PosProductLookupEntity | null>
{
  constructor(private readonly useCase: LookupPosBarcodeUseCase) {}
  handle(query: LookupPosBarcodeQuery): Promise<PosProductLookupEntity | null> {
    return this.useCase.execute(query.input);
  }
}
