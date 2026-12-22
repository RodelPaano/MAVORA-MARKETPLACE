import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type { SubmitRenewalRequestUseCase } from "@/features/subscription/domain/usecases/subscription-usecases";
import type { SubmitRenewalCommand } from "./submit-renewal.command";

export class SubmitRenewalHandler
  implements ICommandHandler<SubmitRenewalCommand, void>
{
  constructor(private readonly useCase: SubmitRenewalRequestUseCase) {}
  handle(command: SubmitRenewalCommand): Promise<void> {
    return this.useCase.execute(command.input);
  }
}
