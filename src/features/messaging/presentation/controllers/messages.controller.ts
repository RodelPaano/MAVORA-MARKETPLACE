import { MessagesDataSource } from "@/features/messaging/data/datasources/messages-data-source";
import { SupabaseMessagingDataSource } from "@/features/messaging/data/datasources/supabase-messaging-data-source";
import { MessagingRepositoryImpl } from "@/features/messaging/data/repositories/messaging.repository.impl";
import {
  mapConversationHeaderEntityToModel,
  mapConversationMessageEntityToModel,
  mapConversationSummaryEntityToModel,
} from "@/features/messaging/data/mapper/messaging.mapper";
import type {
  ConversationHeader,
  ConversationMessage,
  ConversationSummary,
} from "@/features/messaging/data/models/messaging.model";
import {
  EditMessageUseCase,
  FetchConversationHeaderUseCase,
  FetchConversationMessagesUseCase,
  FetchCustomerConversationsUseCase,
  FetchSellerConversationsUseCase,
  MarkConversationArchiveUseCase,
  MarkConversationDeleteUseCase,
  MarkConversationReadUseCase,
  MarkMessagesDeliveredUseCase,
  SendConversationMessageUseCase,
  ToggleMessageDeleteUseCase,
  UpdateMessageStatusUseCase,
} from "@/features/messaging/domain/usecases/messaging-usecases";

export type {
  ConversationHeader,
  ConversationMessage,
  ConversationSummary,
} from "@/features/messaging/data/models/messaging.model";

const repository = new MessagingRepositoryImpl(
  new SupabaseMessagingDataSource(),
  new MessagesDataSource(),
);
const fetchCustomer = new FetchCustomerConversationsUseCase(repository);
const fetchSeller = new FetchSellerConversationsUseCase(repository);
const fetchHeader = new FetchConversationHeaderUseCase(repository);
const fetchMessages = new FetchConversationMessagesUseCase(repository);
const sendMessage = new SendConversationMessageUseCase(repository);
const markRead = new MarkConversationReadUseCase(repository);
const markDelivered = new MarkMessagesDeliveredUseCase(repository);
const toggleDelete = new ToggleMessageDeleteUseCase(repository);
const editMessageUC = new EditMessageUseCase(repository);
const markArchive = new MarkConversationArchiveUseCase(repository);
const markDelete = new MarkConversationDeleteUseCase(repository);
const updateStatus = new UpdateMessageStatusUseCase(repository);

export async function fetchCustomerConversations(
  customerId: string,
): Promise<ConversationSummary[]> {
  const rows = await fetchCustomer.execute(customerId);
  return rows.map(mapConversationSummaryEntityToModel);
}

export async function fetchSellerConversations(
  businessIds: readonly string[],
  viewerId: string,
): Promise<ConversationSummary[]> {
  const rows = await fetchSeller.execute(businessIds, viewerId);
  return rows.map(mapConversationSummaryEntityToModel);
}

export async function fetchConversationHeader(
  conversationId: string,
): Promise<ConversationHeader | null> {
  const header = await fetchHeader.execute(conversationId);
  return header ? mapConversationHeaderEntityToModel(header) : null;
}

export async function fetchConversationMessages(
  conversationId: string,
): Promise<ConversationMessage[]> {
  const rows = await fetchMessages.execute(conversationId);
  return rows.map(mapConversationMessageEntityToModel);
}

export function sendConversationMessage(
  conversationId: string,
  senderId: string,
  content: string,
): Promise<void> {
  return sendMessage.execute(conversationId, senderId, content);
}

export function markConversationRead(conversationId: string): Promise<void> {
  return markRead.execute(conversationId);
}

export function markMessagesDelivered(conversationId: string): Promise<void> {
  return markDelivered.execute(conversationId);
}

export function toggleMessageDelete(
  conversationId: string,
  messageId: string,
): Promise<void> {
  return toggleDelete.execute({ conversationId, messageId });
}

export function editMessage(
  conversationId: string,
  messageId: string,
  newContent: string,
): Promise<void> {
  return editMessageUC.execute({ conversationId, messageId, content: newContent });
}

export function markConversationArchive(conversationId: string): Promise<void> {
  return markArchive.execute(conversationId);
}

export function updateMessageStatus(
  conversationId: string,
  messageIds: string[],
  status: "read" | "delivered" | "deleted",
): Promise<void> {
  return updateStatus.execute({ conversationId, messageIds, status });
}

export function markConversationDelete(conversationId: string): Promise<void> {
  return markDelete.execute(conversationId);
}
