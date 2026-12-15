import {
  InvalidCredentialsError,
  RateLimitExceededError,
} from "@/core/errors/app-error";
import { AppRateLimits } from "@/core/network/rate-limiter";
import { INotificationRepository } from "@/features/notification/domain/repositories/notification.repository";

export class MarkAllReadUseCase {
  constructor(private readonly repository: INotificationRepository) {}

  async execute(): Promise<void> {
    // 1️⃣ The recipient is the signed-in user, not a client value.
    const userId = await this.repository.getCurrentUserId();
    if (userId === null) {
      throw InvalidCredentialsError();
    }

    // 2️⃣ Rate limiting (per user)
    if (!AppRateLimits.notificationActions.tryRegister(userId)) {
      throw RateLimitExceededError();
    }

    // 3️⃣ Persist via repository
    await this.repository.markAllRead();
  }
}
