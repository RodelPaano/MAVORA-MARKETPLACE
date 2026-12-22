import type {
  ConversationHeader,
  ConversationMessage,
  ConversationSummary,
} from "@/features/messaging/data/models/messaging.model";

/** Conversation and message storage contract. */
export interface IMessagesDataSource {
  fetchCustomerConversations(customerId: string): Promise<ConversationSummary[]>;
  fetchSellerConversations(
    businessIds: readonly string[],
    viewerId: string,
  ): Promise<ConversationSummary[]>;
  fetchConversationHeader(
    conversationId: string,
  ): Promise<ConversationHeader | null>;
  fetchConversationMessages(
    conversationId: string,
  ): Promise<ConversationMessage[]>;
  sendMessage(
    conversationId: string,
    senderId: string,
    content: string,
  ): Promise<void>;
  markConversationRead(conversationId: string): Promise<void>;
  markMessagesDelivered(conversationId: string): Promise<void>;
  markConversationArchive(conversationId: string): Promise<void>;
  markConversationDelete(conversationId: string): Promise<void>;
  toggleMessageDelete(conversationId: string, messageId: string): Promise<void>;
  updateMessageStatus(
    conversationId: string,
    messageIds: string[],
    status: string,
  ): Promise<void>;
}
