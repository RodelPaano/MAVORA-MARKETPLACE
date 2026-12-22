import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type {
  AddFavoriteStoreUseCase,
  AddFavoriteUseCase,
  RemoveFavoriteStoreUseCase,
  RemoveFavoriteUseCase,
} from "@/features/favorites/domain/usecases/favorite-usecases";
import type {
  AddFavoriteCommand,
  AddFavoriteStoreCommand,
  RemoveFavoriteCommand,
  RemoveFavoriteStoreCommand,
} from "./favorite-command";

export class AddFavoriteHandler implements ICommandHandler<AddFavoriteCommand, void> {
  constructor(private readonly useCase: AddFavoriteUseCase) {}
  handle(command: AddFavoriteCommand): Promise<void> {
    return this.useCase.execute({
      customerId: command.customerId,
      productId: command.productId,
    });
  }
}

export class RemoveFavoriteHandler
  implements ICommandHandler<RemoveFavoriteCommand, void>
{
  constructor(private readonly useCase: RemoveFavoriteUseCase) {}
  handle(command: RemoveFavoriteCommand): Promise<void> {
    return this.useCase.execute({
      customerId: command.customerId,
      productId: command.productId,
    });
  }
}

export class AddFavoriteStoreHandler
  implements ICommandHandler<AddFavoriteStoreCommand, void>
{
  constructor(private readonly useCase: AddFavoriteStoreUseCase) {}
  handle(command: AddFavoriteStoreCommand): Promise<void> {
    return this.useCase.execute({
      customerId: command.customerId,
      businessId: command.businessId,
    });
  }
}

export class RemoveFavoriteStoreHandler
  implements ICommandHandler<RemoveFavoriteStoreCommand, void>
{
  constructor(private readonly useCase: RemoveFavoriteStoreUseCase) {}
  handle(command: RemoveFavoriteStoreCommand): Promise<void> {
    return this.useCase.execute({
      customerId: command.customerId,
      businessId: command.businessId,
    });
  }
}
