import type { ICommand } from "@/core/cqrs/command/i_command";
import type { ChangePasswordInput } from "@/features/auth/domain/inputs/auth_inputs";

export class ChangePasswordCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: ChangePasswordInput) {}
}
