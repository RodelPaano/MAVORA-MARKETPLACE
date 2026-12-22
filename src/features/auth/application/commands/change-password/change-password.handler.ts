import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type { ChangePasswordUseCase } from "@/features/auth/domain/usecases/command/change_password_usecase";
import type { ChangePasswordCommand } from "./change-password.command";

export class ChangePasswordHandler
  implements ICommandHandler<ChangePasswordCommand, void>
{
  constructor(private readonly useCase: ChangePasswordUseCase) {}
  handle(command: ChangePasswordCommand): Promise<void> {
    return this.useCase.execute(command.input);
  }
}
