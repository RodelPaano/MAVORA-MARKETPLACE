import type { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import type {
  ConversationHeaderEntity,
  ConversationMessageEntity,
  ConversationSummaryEntity,
} from "@/features/messaging/domain/entities/conversation.entity";
import type {
  FetchConversationHeaderUseCase,
  FetchConversationMessagesUseCase,
  FetchCustomerConversationsUseCase,
  FetchSellerConversationsUseCase,
} from "@/features/messaging/domain/usecases/messaging-usecases";
import type {
  GetConversationHeaderQuery,
  GetConversationMessagesQuery,
  GetCustomerConversationsQuery,
  GetSellerConversationsQuery,
} from "./messaging.query";

export class GetCustomerConversationsHandler
  implements IQueryHandler<GetCustomerConversationsQuery, ConversationSummaryEntity[]>
{
  constructor(private readonly useCase: FetchCustomerConversationsUseCase) {}
  handle(query: GetCustomerConversationsQuery): Promise<ConversationSummaryEntity[]> {
    return this.useCase.execute(query.customerId);
  }
}

export class GetSellerConversationsHandler
  implements IQueryHandler<GetSellerConversationsQuery, ConversationSummaryEntity[]>
{
  constructor(private readonly useCase: FetchSellerConversationsUseCase) {}
  handle(query: GetSellerConversationsQuery): Promise<ConversationSummaryEntity[]> {
    return this.useCase.execute(query.businessIds, query.viewerId);
  }
}

export class GetConversationHeaderHandler
  implements IQueryHandler<GetConversationHeaderQuery, ConversationHeaderEntity | null>
{
  constructor(private readonly useCase: FetchConversationHeaderUseCase) {}
  handle(query: GetConversationHeaderQuery): Promise<ConversationHeaderEntity | null> {
    return this.useCase.execute(query.conversationId);
  }
}

export class GetConversationMessagesHandler
  implements IQueryHandler<GetConversationMessagesQuery, ConversationMessageEntity[]>
{
  constructor(private readonly useCase: FetchConversationMessagesUseCase) {}
  handle(query: GetConversationMessagesQuery): Promise<ConversationMessageEntity[]> {
    return this.useCase.execute(query.conversationId);
  }
}
