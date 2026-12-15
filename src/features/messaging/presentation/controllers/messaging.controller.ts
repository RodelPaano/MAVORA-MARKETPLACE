import { mapError } from "@/core/errors/app-error";
import { messagingUseCases } from "@/core/di/messaging_usecases";

import type { MessageSellerInput } from "../../domain/inputs/messaging.inputs";

export type MessagingControllerResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export class MessagingController {
  /** Opens (or creates) the thread with the seller, then sends one message. */
  static async messageSeller(
    input: MessageSellerInput,
  ): Promise<MessagingControllerResult<{ conversationId: string }>> {
    try {
      const conversation = await messagingUseCases.startConversation.execute({
        customerId: input.customerId,
        businessId: input.businessId,
      });

      await messagingUseCases.sendMessage.execute({
        conversationId: conversation.id,
        senderId: input.customerId,
        content: input.content,
      });

      return { success: true, data: { conversationId: conversation.id } };
    } catch (error) {
      return { success: false, error: mapError(error).message };
    }
  }
}
