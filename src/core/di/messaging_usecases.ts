import { SupabaseMessagingDataSource } from "@/features/messaging/data/datasources/supabase-messaging-data-source";
import { MessagingRepositoryImpl } from "@/features/messaging/data/repositories/messaging.repository.impl";
import { SendMessageUseCase } from "@/features/messaging/domain/usecases/commands/send-message.use-case";
import { StartConversationUseCase } from "@/features/messaging/domain/usecases/commands/start-conversation.use-case";

const messagingDataSource = new SupabaseMessagingDataSource();

export const messagingRepository = new MessagingRepositoryImpl(
  messagingDataSource,
);

export const messagingUseCases = {
  startConversation: new StartConversationUseCase(messagingRepository),
  sendMessage: new SendMessageUseCase(messagingRepository),
};
