import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type {
  MarkConversationArchiveUseCase,
  MarkConversationDeleteUseCase,
  MarkConversationReadUseCase,
  MarkMessagesDeliveredUseCase,
  SendConversationMessageUseCase,
  ToggleMessageDeleteUseCase,
} from "@/features/messaging/domain/usecases/messaging-usecases";
import type {
  MarkConversationArchiveCommand,
  MarkConversationDeleteCommand,
  MarkConversationReadCommand,
  MarkMessagesDeliveredCommand,
  SendConversationMessageCommand,
  ToggleMessageDeleteCommand,
} from "./messaging.command";

export class SendConversationMessageHandler
  implements ICommandHandler<SendConversationMessageCommand, void>
{
  constructor(private readonly useCase: SendConversationMessageUseCase) {}
  handle(command: SendConversationMessageCommand): Promise<void> {
    return this.useCase.execute(
      command.conversationId,
      command.senderId,
      command.content,
    );
  }
}

export class MarkConversationReadHandler
  implements ICommandHandler<MarkConversationReadCommand, void>
{
  constructor(private readonly useCase: MarkConversationReadUseCase) {}
  handle(command: MarkConversationReadCommand): Promise<void> {
    return this.useCase.execute(command.conversationId);
  }
}

export class MarkMessagesDeliveredHandler
  implements ICommandHandler<MarkMessagesDeliveredCommand, void>
{
  constructor(private readonly useCase: MarkMessagesDeliveredUseCase) {}
  handle(command: MarkMessagesDeliveredCommand): Promise<void> {
    return this.useCase.execute(command.conversationId);
  }
}

export class ToggleMessageDeleteHandler
  implements ICommandHandler<ToggleMessageDeleteCommand, void>
{
  constructor(private readonly useCase: ToggleMessageDeleteUseCase) {}
  handle(command: ToggleMessageDeleteCommand): Promise<void> {
    return this.useCase.execute({
      conversationId: command.conversationId,
      messageId: command.messageId,
    });
  }
}

export class MarkConversationArchiveHandler
  implements ICommandHandler<MarkConversationArchiveCommand, void>
{
  constructor(private readonly useCase: MarkConversationArchiveUseCase) {}
  handle(command: MarkConversationArchiveCommand): Promise<void> {
    return this.useCase.execute(command.conversationId);
  }
}

export class MarkConversationDeleteHandler
  implements ICommandHandler<MarkConversationDeleteCommand, void>
{
  constructor(private readonly useCase: MarkConversationDeleteUseCase) {}
  handle(command: MarkConversationDeleteCommand): Promise<void> {
    return this.useCase.execute(command.conversationId);
  }
}
