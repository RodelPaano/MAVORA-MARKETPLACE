import type { ICommand } from "@/core/cqrs/command/i_command";
import type {
  AddCartItemInput,
  UpdateCartItemInput,
} from "@/features/cart/domain/inputs/cart.inputs";

export class AddCartItemCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: AddCartItemInput) {}
}

export class UpdateCartItemCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: UpdateCartItemInput) {}
}

export class DeleteCartItemCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly itemId: string) {}
}
