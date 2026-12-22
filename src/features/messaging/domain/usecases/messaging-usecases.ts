import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type {
  ConversationHeaderEntity,
  ConversationMessageEntity,
  ConversationSummaryEntity,
} from "../entities/conversation.entity";
import type {
  EditMessageInput,
  ToggleMessageDeleteInput,
  UpdateMessageStatusInput,
} from "../inputs/messaging.inputs";
import type { IMessagingRepository } from "../repositories/messaging.repository";

const MAX_MESSAGE_LENGTH = 1000;

function assertId(value: string, label: string): void {
  if (!isUuid(value)) throw ValidationError(`Invalid ${label}.`);
}

function validateContent(raw: string): string {
  const content = raw.trim();
  if (!content) throw ValidationError("Type a message first.");
  if (content.length > MAX_MESSAGE_LENGTH) {
    throw ValidationError(
      `Keep the message under ${MAX_MESSAGE_LENGTH} characters.`,
    );
  }
  return content;
}

export class FetchCustomerConversationsUseCase {
  constructor(private readonly repository: IMessagingRepository) {}
  execute(customerId: string): Promise<ConversationSummaryEntity[]> {
    assertId(customerId, "customer account");
    return this.repository.fetchCustomerConversations(customerId);
  }
}

export class FetchSellerConversationsUseCase {
  constructor(private readonly repository: IMessagingRepository) {}
  execute(
    businessIds: readonly string[],
    viewerId: string,
  ): Promise<ConversationSummaryEntity[]> {
    if (!businessIds.length) return Promise.resolve([]);
    businessIds.forEach((id) => assertId(id, "business"));
    assertId(viewerId, "seller account");
    return this.repository.fetchSellerConversations(businessIds, viewerId);
  }
}

export class FetchConversationHeaderUseCase {
  constructor(private readonly repository: IMessagingRepository) {}
  execute(conversationId: string): Promise<ConversationHeaderEntity | null> {
    assertId(conversationId, "conversation");
    return this.repository.fetchConversationHeader(conversationId);
  }
}

export class FetchConversationMessagesUseCase {
  constructor(private readonly repository: IMessagingRepository) {}
  execute(conversationId: string): Promise<ConversationMessageEntity[]> {
    assertId(conversationId, "conversation");
    return this.repository.fetchConversationMessages(conversationId);
  }
}

export class SendConversationMessageUseCase {
  constructor(private readonly repository: IMessagingRepository) {}
  async execute(
    conversationId: string,
    senderId: string,
    rawContent: string,
  ): Promise<void> {
    assertId(conversationId, "conversation");
    assertId(senderId, "sender");
    await this.repository.sendConversationMessage(
      conversationId,
      senderId,
      validateContent(rawContent),
    );
  }
}

export class MarkConversationReadUseCase {
  constructor(private readonly repository: IMessagingRepository) {}
  async execute(conversationId: string): Promise<void> {
    assertId(conversationId, "conversation");
    await this.repository.markConversationRead(conversationId);
  }
}

export class MarkMessagesDeliveredUseCase {
  constructor(private readonly repository: IMessagingRepository) {}
  async execute(conversationId: string): Promise<void> {
    assertId(conversationId, "conversation");
    await this.repository.markMessagesDelivered(conversationId);
  }
}

export class ToggleMessageDeleteUseCase {
  constructor(private readonly repository: IMessagingRepository) {}
  async execute(input: ToggleMessageDeleteInput): Promise<void> {
    assertId(input.conversationId, "conversation");
    assertId(input.messageId, "message");
    await this.repository.toggleMessageDelete(
      input.conversationId,
      input.messageId,
    );
  }
}

export class EditMessageUseCase {
  constructor(private readonly repository: IMessagingRepository) {}
  async execute(input: EditMessageInput): Promise<void> {
    assertId(input.conversationId, "conversation");
    assertId(input.messageId, "message");
    await this.repository.editMessage(
      input.conversationId,
      input.messageId,
      validateContent(input.content),
    );
  }
}

export class MarkConversationArchiveUseCase {
  constructor(private readonly repository: IMessagingRepository) {}
  async execute(conversationId: string): Promise<void> {
    assertId(conversationId, "conversation");
    await this.repository.markConversationArchive(conversationId);
  }
}

export class MarkConversationDeleteUseCase {
  constructor(private readonly repository: IMessagingRepository) {}
  async execute(conversationId: string): Promise<void> {
    assertId(conversationId, "conversation");
    await this.repository.markConversationDelete(conversationId);
  }
}

export class UpdateMessageStatusUseCase {
  constructor(private readonly repository: IMessagingRepository) {}
  async execute(input: UpdateMessageStatusInput): Promise<void> {
    assertId(input.conversationId, "conversation");
    if (!input.messageIds.length) return;
    input.messageIds.forEach((id) => assertId(id, "message"));
    await this.repository.updateMessageStatus(input);
  }
}
