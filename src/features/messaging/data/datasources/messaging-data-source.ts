import type {
  ConversationDto,
  MessageDto,
} from "../dto/responses/conversation-dto";

/**
 * Pure contract. No business rules live here.
 */
export interface IMessagingDataSource {
  /** Find the thread for this customer and business, or insert a new one. */
  findOrCreateConversation(
    customerId: string,
    businessId: string,
  ): Promise<ConversationDto>;

  insertMessage(input: {
    conversationId: string;
    senderId: string;
    content: string;
  }): Promise<MessageDto>;
}
