import type {
  ConversationEntity,
  ConversationHeaderEntity,
  ConversationMessageEntity,
  ConversationSummaryEntity,
} from "@/features/messaging/domain/entities/conversation.entity";
import type {
  SendMessageInput,
  StartConversationInput,
  UpdateMessageStatusInput,
} from "@/features/messaging/domain/inputs/messaging.inputs";
import type { IMessagingRepository } from "@/features/messaging/domain/repositories/messaging.repository";
import type { IMessagingDataSource } from "../datasources/messaging-data-source";
import type { IMessagesDataSource } from "../datasources/i-messages-data-source";
import { mapConversationDtoToEntity } from "../mapper/conversation-mapper";

export class MessagingRepositoryImpl implements IMessagingRepository {
  constructor(
    private readonly dataSource: IMessagingDataSource,
    private readonly messagesDataSource?: IMessagesDataSource,
  ) {}

  private getMessagesDataSource(): IMessagesDataSource {
    if (!this.messagesDataSource) {
      throw new Error("Messages data source is not configured.");
    }
    return this.messagesDataSource;
  }

  async startConversation(
    input: StartConversationInput,
  ): Promise<ConversationEntity> {
    const dto = await this.dataSource.findOrCreateConversation(
      input.customerId,
      input.businessId,
    );
    return mapConversationDtoToEntity(dto);
  }

  async sendMessage(input: SendMessageInput): Promise<void> {
    await this.dataSource.insertMessage({
      conversationId: input.conversationId,
      senderId: input.senderId,
      content: input.content,
    });
  }

  fetchCustomerConversations(
    customerId: string,
  ): Promise<ConversationSummaryEntity[]> {
    return this.getMessagesDataSource().fetchCustomerConversations(customerId);
  }

  fetchSellerConversations(
    businessIds: readonly string[],
    viewerId: string,
  ): Promise<ConversationSummaryEntity[]> {
    return this.getMessagesDataSource().fetchSellerConversations(
      businessIds,
      viewerId,
    );
  }

  fetchConversationHeader(
    conversationId: string,
  ): Promise<ConversationHeaderEntity | null> {
    return this.getMessagesDataSource().fetchConversationHeader(conversationId);
  }

  fetchConversationMessages(
    conversationId: string,
  ): Promise<ConversationMessageEntity[]> {
    return this.getMessagesDataSource().fetchConversationMessages(conversationId);
  }

  sendConversationMessage(
    conversationId: string,
    senderId: string,
    content: string,
  ): Promise<void> {
    return this.getMessagesDataSource().sendMessage(
      conversationId,
      senderId,
      content,
    );
  }

  markConversationRead(conversationId: string): Promise<void> {
    return this.getMessagesDataSource().markConversationRead(conversationId);
  }

  markMessagesDelivered(conversationId: string): Promise<void> {
    return this.getMessagesDataSource().markMessagesDelivered(conversationId);
  }

  toggleMessageDelete(conversationId: string, messageId: string): Promise<void> {
    return this.getMessagesDataSource().toggleMessageDelete(
      conversationId,
      messageId,
    );
  }

  editMessage(
    conversationId: string,
    messageId: string,
    content: string,
  ): Promise<void> {
    void content;
    return this.getMessagesDataSource().updateMessageStatus(
      conversationId,
      [messageId],
      "edited",
    );
  }

  markConversationArchive(conversationId: string): Promise<void> {
    return this.getMessagesDataSource().markConversationArchive(conversationId);
  }

  markConversationDelete(conversationId: string): Promise<void> {
    return this.getMessagesDataSource().markConversationDelete(conversationId);
  }

  updateMessageStatus(input: UpdateMessageStatusInput): Promise<void> {
    return this.getMessagesDataSource().updateMessageStatus(
      input.conversationId,
      input.messageIds,
      input.status,
    );
  }
}
