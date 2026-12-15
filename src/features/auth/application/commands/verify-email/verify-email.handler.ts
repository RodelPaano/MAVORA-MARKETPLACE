import { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import { mapError } from "@/core/errors/app-error";
import { VerifyEmailUseCase } from "@/features/auth/domain/usecases/command/verify_email_usecase";
import { VerifyEmailCommand } from "./verify-email.command";
import { VerifyEmailResult } from "./verify-email.result";

export class VerifyEmailHandler
  implements ICommandHandler<VerifyEmailCommand, VerifyEmailResult>
{
  constructor(private readonly verifyEmailUseCase: VerifyEmailUseCase) {}

  async handle(command: VerifyEmailCommand): Promise<VerifyEmailResult> {
    try {
      await this.verifyEmailUseCase.execute({ token: command.token });
      return new VerifyEmailResult(true);
    } catch (err: unknown) {
      return new VerifyEmailResult(false, mapError(err).message);
    }
  }
}
