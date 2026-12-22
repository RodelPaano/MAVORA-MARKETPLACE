import type { ICommand } from "@/core/cqrs/command/i_command";
import type {
  PosProductLookupEntity,
  PosSaleEntity,
} from "@/features/pos/domain/entities/pos.entity";
import type {
  PosCreateSaleInput,
  PosQuickAddProductInput,
} from "@/features/pos/domain/inputs/pos.inputs";

export class CreatePosSaleCommand implements ICommand<PosSaleEntity> {
  readonly __resultType?: PosSaleEntity;
  constructor(readonly input: PosCreateSaleInput) {}
}

export class QuickAddPosProductCommand
  implements ICommand<PosProductLookupEntity>
{
  readonly __resultType?: PosProductLookupEntity;
  constructor(readonly input: PosQuickAddProductInput) {}
}
