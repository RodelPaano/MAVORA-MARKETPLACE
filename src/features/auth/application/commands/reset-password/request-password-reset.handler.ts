import { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import { AppError, mapError } from "@/core/errors/app-error";
import { RequestPasswordResetUseCase } from "@/features/auth/domain/usecases/command/request_password_reset_usecase";
import { RequestPasswordResetCommand } from "./request-password-reset.command";
import { RequestPasswordResetResult } from "./request-password-reset.result";

export class RequestPasswordResetHandler
  implements ICommandHandler<RequestPasswordResetCommand, RequestPasswordResetResult>
{
  constructor(private readonly requestPasswordResetUseCase: RequestPasswordResetUseCase) {}

  async handle(command: RequestPasswordResetCommand): Promise<RequestPasswordResetResult> {
    try {
      await this.requestPasswordResetUseCase.execute({ email: command.email });
      return new RequestPasswordResetResult(true);
    } catch (err: unknown) {
      const error = err instanceof AppError ? err : mapError(err);
      if (error.kind === "validation" || error.kind === "rate_limit") {
        return new RequestPasswordResetResult(false, error.message);
      }

      // Do not expose whether an address is registered based on the auth response.
      return new RequestPasswordResetResult(true);
    }
  }
}
