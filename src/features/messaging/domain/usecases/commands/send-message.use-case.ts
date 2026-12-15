import { RateLimitExceededError } from "@/core/errors/app-error";
import { AppRateLimits } from "@/core/network/rate-limiter";
import { InputValidator } from "@/core/validation/input.validation";

import type { SendMessageInput } from "../../inputs/messaging.inputs";
import type { IMessagingRepository } from "../../repositories/messaging.repository";

export const MAX_MESSAGE_LENGTH = 1000;

export class SendMessageUseCase {
  constructor(private readonly repository: IMessagingRepository) {}

  async execute(params: SendMessageInput): Promise<void> {
    // 1️⃣ Validate and trim before anything leaves the device.
    const conversationId = InputValidator.requiredText(
      params.conversationId,
      "Conversation",
    );
    const content = InputValidator.textMaxLength(
      params.content,
      "Message",
      MAX_MESSAGE_LENGTH,
    );

    // 2️⃣ The sender owns the rate limit, not the client.
    if (!AppRateLimits.sensitiveActions.tryRegister(`message:${params.senderId}`)) {
      throw RateLimitExceededError();
    }

    // 3️⃣ Persist.
    await this.repository.sendMessage({
      conversationId,
      senderId: params.senderId,
      content,
    });
  }
}
