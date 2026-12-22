import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type {
  PosProductLookupEntity,
  PosSaleEntity,
} from "@/features/pos/domain/entities/pos.entity";
import type { CreatePosSaleUseCase } from "@/features/pos/domain/usecases/command/create_pos_sale_usecase";
import type { QuickAddPosProductUseCase } from "@/features/pos/domain/usecases/command/quick_add_pos_product_usecase";
import type {
  CreatePosSaleCommand,
  QuickAddPosProductCommand,
} from "./pos.command";

export class CreatePosSaleHandler
  implements ICommandHandler<CreatePosSaleCommand, PosSaleEntity>
{
  constructor(private readonly useCase: CreatePosSaleUseCase) {}
  handle(command: CreatePosSaleCommand): Promise<PosSaleEntity> {
    return this.useCase.execute(command.input);
  }
}

export class QuickAddPosProductHandler
  implements ICommandHandler<QuickAddPosProductCommand, PosProductLookupEntity>
{
  constructor(private readonly useCase: QuickAddPosProductUseCase) {}
  handle(command: QuickAddPosProductCommand): Promise<PosProductLookupEntity> {
    return this.useCase.execute(command.input);
  }
}
