import type {
  ConversationHeaderEntity,
  ConversationMessageEntity,
  ConversationSummaryEntity,
  MessageStatusEntity,
} from "../entities/conversation.entity";
import type { ConversationEntity } from "../entities/conversation.entity";
import type {
  SendMessageInput,
  StartConversationInput,
  UpdateMessageStatusInput,
} from "../inputs/messaging.inputs";

export interface IMessagingRepository {
  /** Returns the existing thread for this customer and business, or creates it. */
  startConversation(input: StartConversationInput): Promise<ConversationEntity>;

  sendMessage(input: SendMessageInput): Promise<void>;

  fetchCustomerConversations(
    customerId: string,
  ): Promise<ConversationSummaryEntity[]>;

  fetchSellerConversations(
    businessIds: readonly string[],
    viewerId: string,
  ): Promise<ConversationSummaryEntity[]>;

  fetchConversationHeader(
    conversationId: string,
  ): Promise<ConversationHeaderEntity | null>;

  fetchConversationMessages(
    conversationId: string,
  ): Promise<ConversationMessageEntity[]>;

  sendConversationMessage(
    conversationId: string,
    senderId: string,
    content: string,
  ): Promise<void>;

  markConversationRead(conversationId: string): Promise<void>;

  markMessagesDelivered(conversationId: string): Promise<void>;

  toggleMessageDelete(conversationId: string, messageId: string): Promise<void>;

  editMessage(
    conversationId: string,
    messageId: string,
    content: string,
  ): Promise<void>;

  markConversationArchive(conversationId: string): Promise<void>;

  markConversationDelete(conversationId: string): Promise<void>;

  updateMessageStatus(input: UpdateMessageStatusInput): Promise<void>;
}

export type { MessageStatusEntity };
