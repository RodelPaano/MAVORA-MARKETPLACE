export type ConversationDto = {
  id: string;
  customer_id: string;
  business_id: string;
  last_message: string | null;
  last_message_at: string | null;
  last_message_sender_id: string | null;
  unread_count_customer: number | null;
  unread_count_seller: number | null;
  created_at: string;
  updated_at: string;
};

export type MessageDto = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  message_type: string | null;
  related_order_id: string | null;
  is_read: boolean | null;
  created_at: string;
};
