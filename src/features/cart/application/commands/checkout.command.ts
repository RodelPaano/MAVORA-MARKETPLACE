import type { ICommand } from "@/core/cqrs/command/i_command";
import type { PlaceCustomerOrderInput } from "@/features/cart/domain/inputs/checkout.inputs";

export class PlaceCustomerOrderCommand implements ICommand<string> {
  readonly __resultType?: string;
  constructor(readonly input: PlaceCustomerOrderInput) {}
}
