import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import { mapError } from "@/core/errors/app-error";

import type { MarkNotificationReadUseCase } from "../../../domain/usecases/commands/mark-notification-read.use-case";
import type { MarkReadCommand } from "./mark-read.command";
import { MarkReadResult } from "./mark-read.result";

export class MarkReadHandler implements ICommandHandler<
  MarkReadCommand,
  MarkReadResult
> {
  constructor(private readonly useCase: MarkNotificationReadUseCase) {}

  async handle(command: MarkReadCommand): Promise<MarkReadResult> {
    try {
      await this.useCase.execute({ notificationId: command.notificationId });
      return new MarkReadResult(command.notificationId, true);
    } catch (err) {
      // Never show raw backend errors to the UI.
      return new MarkReadResult(command.notificationId, false, mapError(err).message);
    }
  }
}
