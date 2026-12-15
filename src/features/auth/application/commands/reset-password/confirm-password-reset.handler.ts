import { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import { mapError } from "@/core/errors/app-error";
import { ConfirmPasswordResetUseCase } from "@/features/auth/domain/usecases/command/confirm_password_reset_usecase";
import { ConfirmPasswordResetCommand } from "./confirm-password-reset.command";
import { ConfirmPasswordResetResult } from "./confirm-password-reset.result";

export class ConfirmPasswordResetHandler
  implements ICommandHandler<ConfirmPasswordResetCommand, ConfirmPasswordResetResult>
{
  constructor(private readonly confirmPasswordResetUseCase: ConfirmPasswordResetUseCase) {}

  async handle(command: ConfirmPasswordResetCommand): Promise<ConfirmPasswordResetResult> {
    try {
      await this.confirmPasswordResetUseCase.execute({
        token: command.token,
        password: command.password,
      });
      return new ConfirmPasswordResetResult(true);
    } catch (err: unknown) {
      return new ConfirmPasswordResetResult(false, mapError(err).message);
    }
  }
}
