import { commandBus, queryBus } from "./service_locator";
import { posUseCases } from "./pos_usecases";
import {
  CreatePosSaleCommand,
  QuickAddPosProductCommand,
} from "@/features/pos/application/commands/pos.command";
import {
  CreatePosSaleHandler,
  QuickAddPosProductHandler,
} from "@/features/pos/application/commands/pos.handler";
import { LookupPosBarcodeQuery } from "@/features/pos/application/queries/pos.query";
import { LookupPosBarcodeHandler } from "@/features/pos/application/queries/pos.handler";

export function setupPosApplication(): void {
  if (commandBus.has(CreatePosSaleCommand)) return;
  commandBus.register(
    CreatePosSaleCommand,
    new CreatePosSaleHandler(posUseCases.createSale),
  );
  commandBus.register(
    QuickAddPosProductCommand,
    new QuickAddPosProductHandler(posUseCases.quickAddProduct),
  );
  queryBus.register(
    LookupPosBarcodeQuery,
    new LookupPosBarcodeHandler(posUseCases.lookupBarcode),
  );
}
