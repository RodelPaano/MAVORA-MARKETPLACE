import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";

import type { ConversationEntity } from "../../entities/conversation.entity";
import type { StartConversationInput } from "../../inputs/messaging.inputs";
import type { IMessagingRepository } from "../../repositories/messaging.repository";

export class StartConversationUseCase {
  constructor(private readonly repository: IMessagingRepository) {}

  async execute(params: StartConversationInput): Promise<ConversationEntity> {
    if (!isUuid(params.customerId)) {
      throw ValidationError("You must be signed in to message a seller.");
    }
    if (!isUuid(params.businessId)) {
      throw ValidationError("This store cannot receive messages right now.");
    }

    return await this.repository.startConversation({
      customerId: params.customerId,
      businessId: params.businessId,
    });
  }
}
