import type { ICommand } from "@/core/cqrs/command/i_command";

export class CancelCustomerOrderCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly orderId: string) {}
}
