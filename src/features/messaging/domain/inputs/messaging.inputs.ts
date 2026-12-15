export interface StartConversationInput {
  readonly customerId: string;
  readonly businessId: string;
}

export interface SendMessageInput {
  readonly conversationId: string;
  readonly senderId: string;
  readonly content: string;
}

/** What the "Message seller" sheet needs before it can send. */
export interface MessageSellerInput {
  readonly customerId: string;
  readonly businessId: string;
  readonly content: string;
}
