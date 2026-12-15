import {
  InvalidCredentialsError,
  RateLimitExceededError,
} from "@/core/errors/app-error";
import { AppRateLimits } from "@/core/network/rate-limiter";
import { InputValidator } from "@/core/validation/input.validation";
import {
  MarkNotificationReadInput,
} from "@/features/notification/domain/inputs/notifications.inputs";
import { INotificationRepository } from "@/features/notification/domain/repositories/notification.repository";

export class MarkNotificationReadUseCase {
  constructor(private readonly repository: INotificationRepository) {}

  async execute(params: MarkNotificationReadInput): Promise<void> {
    // 1️⃣ Validate & normalize input
    const notificationId = InputValidator.requiredText(
      params.notificationId,
      "Notification ID",
    );

    // 2️⃣ The signed-in user owns the rate limit, not the client.
    const userId = await this.repository.getCurrentUserId();
    if (userId === null) {
      throw InvalidCredentialsError();
    }

    if (!AppRateLimits.notificationActions.tryRegister(`notif:${userId}`)) {
      throw RateLimitExceededError();
    }

    // 3️⃣ Persist via repository
    await this.repository.markRead({ notificationId });
  }
}
