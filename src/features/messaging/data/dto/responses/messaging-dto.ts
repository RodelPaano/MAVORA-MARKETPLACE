export type CustomerConversationRowDto = {
  id: string;
  last_message: string | null;
  last_message_at: string | null;
  last_message_sender_id: string | null;
  unread_count_customer: number | null;
  customer_id: string;
  businesses:
    | { business_name: string }
    | { business_name: string }[]
    | null;
};

export type SellerConversationRowDto = {
  id: string;
  customer_id: string;
  last_message: string | null;
  last_message_at: string | null;
  last_message_sender_id: string | null;
  unread_count_seller: number | null;
};

export type MessageRowDto = {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
  status?: string | null;
  is_read?: boolean | null;
};

export type BusinessCustomerDto = {
  customer_id: string;
  full_name: string | null;
};
