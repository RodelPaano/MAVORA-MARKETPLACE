import type { ConversationEntity } from "@/features/messaging/domain/entities/conversation.entity";
import type {
  SendMessageInput,
  StartConversationInput,
} from "@/features/messaging/domain/inputs/messaging.inputs";
import type { IMessagingRepository } from "@/features/messaging/domain/repositories/messaging.repository";

import type { IMessagingDataSource } from "../datasources/messaging-data-source";
import { mapConversationDtoToEntity } from "../mapper/messaging.mapper";

export class MessagingRepositoryImpl implements IMessagingRepository {
  constructor(private readonly dataSource: IMessagingDataSource) {}

  async startConversation(
    input: StartConversationInput,
  ): Promise<ConversationEntity> {
    const dto = await this.dataSource.findOrCreateConversation(
      input.customerId,
      input.businessId,
    );
    return mapConversationDtoToEntity(dto);
  }

  async sendMessage(input: SendMessageInput): Promise<void> {
    await this.dataSource.insertMessage({
      conversationId: input.conversationId,
      senderId: input.senderId,
      content: input.content,
    });
  }
}
