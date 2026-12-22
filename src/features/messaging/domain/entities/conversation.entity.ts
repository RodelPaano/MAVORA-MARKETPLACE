/**
 * A chat thread between one customer and one business.
 * Mirrors the `public.conversations` table.
 */
export interface ConversationEntity {
  readonly id: string;
  readonly customerId: string;
  readonly businessId: string;
  readonly lastMessage: string | null;
  readonly lastMessageAt: Date | null;
  readonly lastMessageSenderId: string | null;
  readonly unreadCountCustomer: number;
  readonly unreadCountSeller: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

/** Mirrors the `public.messages` table. */
export interface MessageEntity {
  readonly id: string;
  readonly conversationId: string;
  readonly senderId: string;
  readonly content: string;
  readonly messageType: "text" | "image" | "order";
  readonly relatedOrderId: string | null;
  readonly isRead: boolean;
  readonly createdAt: Date;
}

export type ConversationSummaryEntity = {
  id: string;
  title: string;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
  lastMessageIsMine: boolean;
};

export type ConversationMessageEntity = {
  id: string;
  senderId: string;
  content: string;
  createdAt: string;
  status: "sent" | "delivered" | "read" | "deleted";
};

export type ConversationHeaderEntity = {
  id: string;
  businessName: string;
  customerName: string;
};

export type MessageStatusEntity = "read" | "delivered" | "deleted";
