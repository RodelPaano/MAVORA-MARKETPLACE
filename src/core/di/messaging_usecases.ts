import { SupabaseMessagingDataSource } from "@/features/messaging/data/datasources/supabase-messaging-data-source";
import { MessagesDataSource } from "@/features/messaging/data/datasources/messages-data-source";
import { MessagingRepositoryImpl } from "@/features/messaging/data/repositories/messaging.repository.impl";
import { SendMessageUseCase } from "@/features/messaging/domain/usecases/commands/send-message.use-case";
import { StartConversationUseCase } from "@/features/messaging/domain/usecases/commands/start-conversation.use-case";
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

const messagingDataSource = new SupabaseMessagingDataSource();

export const messagingRepository = new MessagingRepositoryImpl(
  messagingDataSource,
  new MessagesDataSource(),
);

export const messagingUseCases = {
  startConversation: new StartConversationUseCase(messagingRepository),
  sendMessage: new SendMessageUseCase(messagingRepository),
  fetchCustomerConversations: new FetchCustomerConversationsUseCase(
    messagingRepository,
  ),
  fetchSellerConversations: new FetchSellerConversationsUseCase(messagingRepository),
  fetchConversationHeader: new FetchConversationHeaderUseCase(messagingRepository),
  fetchConversationMessages: new FetchConversationMessagesUseCase(messagingRepository),
  sendConversationMessage: new SendConversationMessageUseCase(messagingRepository),
  markConversationRead: new MarkConversationReadUseCase(messagingRepository),
  markMessagesDelivered: new MarkMessagesDeliveredUseCase(messagingRepository),
  toggleMessageDelete: new ToggleMessageDeleteUseCase(messagingRepository),
  editMessage: new EditMessageUseCase(messagingRepository),
  markConversationArchive: new MarkConversationArchiveUseCase(messagingRepository),
  markConversationDelete: new MarkConversationDeleteUseCase(messagingRepository),
  updateMessageStatus: new UpdateMessageStatusUseCase(messagingRepository),
};
