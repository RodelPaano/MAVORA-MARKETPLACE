import type { ICommand } from "@/core/cqrs/command/i_command";
import type { DeleteAccountInput } from "@/features/auth/domain/inputs/auth_inputs";

export class DeleteAccountCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: DeleteAccountInput) {}
}
