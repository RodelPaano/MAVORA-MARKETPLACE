import type {
  ConversationEntity,
  MessageEntity,
} from "@/features/messaging/domain/entities/conversation.entity";

import type {
  ConversationDto,
  MessageDto,
} from "../dto/responses/conversation-dto";

const MESSAGE_TYPES = ["text", "image", "order"] as const;

function toMessageType(value: string | null): MessageEntity["messageType"] {
  const match = MESSAGE_TYPES.find((type) => type === value);
  return match ?? "text";
}

export function mapConversationDtoToEntity(
  dto: ConversationDto,
): ConversationEntity {
  return {
    id: dto.id,
    customerId: dto.customer_id,
    businessId: dto.business_id,
    lastMessage: dto.last_message ?? null,
    lastMessageAt: dto.last_message_at ? new Date(dto.last_message_at) : null,
    lastMessageSenderId: dto.last_message_sender_id ?? null,
    unreadCountCustomer: dto.unread_count_customer ?? 0,
    unreadCountSeller: dto.unread_count_seller ?? 0,
    createdAt: new Date(dto.created_at),
    updatedAt: new Date(dto.updated_at),
  };
}

export function mapMessageDtoToEntity(dto: MessageDto): MessageEntity {
  return {
    id: dto.id,
    conversationId: dto.conversation_id,
    senderId: dto.sender_id,
    content: dto.content,
    messageType: toMessageType(dto.message_type),
    relatedOrderId: dto.related_order_id ?? null,
    isRead: dto.is_read === true,
    createdAt: new Date(dto.created_at),
  };
}
