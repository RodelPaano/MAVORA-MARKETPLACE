import type { ConversationEntity } from "../entities/conversation.entity";
import type {
  SendMessageInput,
  StartConversationInput,
} from "../inputs/messaging.inputs";

export interface IMessagingRepository {
  /** Returns the existing thread for this customer and business, or creates it. */
  startConversation(input: StartConversationInput): Promise<ConversationEntity>;

  sendMessage(input: SendMessageInput): Promise<void>;
}
