import type { ICommand } from "@/core/cqrs/command/i_command";

export class AddFavoriteCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly customerId: string, readonly productId: string) {}
}

export class RemoveFavoriteCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly customerId: string, readonly productId: string) {}
}

export class AddFavoriteStoreCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly customerId: string, readonly businessId: string) {}
}

export class RemoveFavoriteStoreCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly customerId: string, readonly businessId: string) {}
}
