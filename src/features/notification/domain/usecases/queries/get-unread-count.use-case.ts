import { INotificationRepository } from "@/features/notification/domain/repositories/notification.repository";

export class GetUnreadCountUseCase {
  constructor(private readonly repository: INotificationRepository) {}

  /**
   * The RPC uses the signed-in user from the session, so this needs no input.
   */
  async execute(): Promise<number> {
    return await this.repository.getUnreadCount();
  }
}
