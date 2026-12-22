import type { IQuery } from "@/core/cqrs/query/i_query";
import type {
  ConversationHeaderEntity,
  ConversationMessageEntity,
  ConversationSummaryEntity,
} from "@/features/messaging/domain/entities/conversation.entity";

export class GetCustomerConversationsQuery
  implements IQuery<ConversationSummaryEntity[]>
{
  readonly __resultType?: ConversationSummaryEntity[];
  constructor(readonly customerId: string) {}
}

export class GetSellerConversationsQuery
  implements IQuery<ConversationSummaryEntity[]>
{
  readonly __resultType?: ConversationSummaryEntity[];
  constructor(
    readonly businessIds: readonly string[],
    readonly viewerId: string,
  ) {}
}

export class GetConversationHeaderQuery
  implements IQuery<ConversationHeaderEntity | null>
{
  readonly __resultType?: ConversationHeaderEntity | null;
  constructor(readonly conversationId: string) {}
}

export class GetConversationMessagesQuery
  implements IQuery<ConversationMessageEntity[]>
{
  readonly __resultType?: ConversationMessageEntity[];
  constructor(readonly conversationId: string) {}
}
