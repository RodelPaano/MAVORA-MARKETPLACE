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

export type ConversationIdInput = {
  readonly conversationId: string;
};

export type SellerConversationsInput = {
  readonly businessIds: readonly string[];
  readonly viewerId: string;
};

export type ToggleMessageDeleteInput = {
  readonly conversationId: string;
  readonly messageId: string;
};

export type UpdateMessageStatusInput = {
  readonly conversationId: string;
  readonly messageIds: string[];
  readonly status: "read" | "delivered" | "deleted";
};

export type EditMessageInput = {
  readonly conversationId: string;
  readonly messageId: string;
  readonly content: string;
};
