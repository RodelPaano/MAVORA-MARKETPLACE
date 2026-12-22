import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type { ChangeEmailUseCase } from "@/features/auth/domain/usecases/command/change_email_usecase";
import type { ChangeEmailCommand } from "./change-email.command";

export class ChangeEmailHandler
  implements ICommandHandler<ChangeEmailCommand, void>
{
  constructor(private readonly useCase: ChangeEmailUseCase) {}
  handle(command: ChangeEmailCommand): Promise<void> {
    return this.useCase.execute(command.input);
  }
}
