export type ConversationSummaryModel = {
  id: string;
  title: string;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
  lastMessageIsMine: boolean;
};

export type ConversationMessageModel = {
  id: string;
  senderId: string;
  content: string;
  createdAt: string;
  status: "sent" | "delivered" | "read" | "deleted";
};

export type ConversationHeaderModel = {
  id: string;
  businessName: string;
  customerName: string;
};

export type ConversationSummary = ConversationSummaryModel;
export type ConversationMessage = ConversationMessageModel;
export type ConversationHeader = ConversationHeaderModel;
