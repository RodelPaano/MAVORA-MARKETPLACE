import type { ICommand } from "@/core/cqrs/command/i_command";
import type { SubmitRenewalInput } from "@/features/subscription/domain/inputs/seller-renewal.inputs";

export class SubmitRenewalCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: SubmitRenewalInput) {}
}
