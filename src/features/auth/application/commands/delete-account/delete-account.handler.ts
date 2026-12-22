import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type { DeleteAccountUseCase } from "@/features/auth/domain/usecases/command/delete_account_usecase";
import type { DeleteAccountCommand } from "./delete-account.command";

export class DeleteAccountHandler
  implements ICommandHandler<DeleteAccountCommand, void>
{
  constructor(private readonly useCase: DeleteAccountUseCase) {}
  handle(command: DeleteAccountCommand): Promise<void> {
    return this.useCase.execute(command.input);
  }
}
