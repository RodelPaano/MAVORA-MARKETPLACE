import { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import { mapError } from "@/core/errors/app-error";
import { MarkAllReadUseCase } from "@/features/notification/domain/usecases/commands/mark-all-read.use-case";
import { MarkAllReadCommand } from "./mark-all-read.command";
import { MarkAllReadResult } from "./mark-all-read.result";

export class MarkAllReadHandler implements ICommandHandler<
  MarkAllReadCommand,
  MarkAllReadResult
> {
  constructor(private readonly markAllReadUseCase: MarkAllReadUseCase) {}

  async handle(command: MarkAllReadCommand): Promise<MarkAllReadResult> {
    try {
      await this.markAllReadUseCase.execute();
      return new MarkAllReadResult(true);
    } catch (err) {
      // Never show raw backend errors to the UI.
      return new MarkAllReadResult(false, mapError(err).message);
    }
  }
}
