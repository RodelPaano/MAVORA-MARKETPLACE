import type { ICommand } from "@/core/cqrs/command/i_command";

export class SendConversationMessageCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(
    readonly conversationId: string,
    readonly senderId: string,
    readonly content: string,
  ) {}
}

export class MarkConversationReadCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly conversationId: string) {}
}

export class MarkMessagesDeliveredCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly conversationId: string) {}
}

export class ToggleMessageDeleteCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly conversationId: string, readonly messageId: string) {}
}

export class MarkConversationArchiveCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly conversationId: string) {}
}

export class MarkConversationDeleteCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly conversationId: string) {}
}
