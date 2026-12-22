import type { IQuery } from "@/core/cqrs/query/i_query";
import type { PosProductLookupEntity } from "@/features/pos/domain/entities/pos.entity";
import type { PosBarcodeLookupInput } from "@/features/pos/domain/inputs/pos.inputs";

export class LookupPosBarcodeQuery
  implements IQuery<PosProductLookupEntity | null>
{
  readonly __resultType?: PosProductLookupEntity | null;
  constructor(readonly input: PosBarcodeLookupInput) {}
}
