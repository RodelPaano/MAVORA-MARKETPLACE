import { commandBus, queryBus } from "./service_locator";
import { messagingRepository } from "./messaging_usecases";
import {
  FetchConversationHeaderUseCase,
  FetchConversationMessagesUseCase,
  FetchCustomerConversationsUseCase,
  FetchSellerConversationsUseCase,
  MarkConversationArchiveUseCase,
  MarkConversationDeleteUseCase,
  MarkConversationReadUseCase,
  MarkMessagesDeliveredUseCase,
  SendConversationMessageUseCase,
  ToggleMessageDeleteUseCase,
} from "@/features/messaging/domain/usecases/messaging-usecases";
import {
  MarkConversationArchiveCommand,
  MarkConversationDeleteCommand,
  MarkConversationReadCommand,
  MarkMessagesDeliveredCommand,
  SendConversationMessageCommand,
  ToggleMessageDeleteCommand,
} from "@/features/messaging/application/commands/messaging.command";
import {
  MarkConversationArchiveHandler,
  MarkConversationDeleteHandler,
  MarkConversationReadHandler,
  MarkMessagesDeliveredHandler,
  SendConversationMessageHandler,
  ToggleMessageDeleteHandler,
} from "@/features/messaging/application/commands/messaging.handler";
import {
  GetConversationHeaderQuery,
  GetConversationMessagesQuery,
  GetCustomerConversationsQuery,
  GetSellerConversationsQuery,
} from "@/features/messaging/application/queries/messaging.query";
import {
  GetConversationHeaderHandler,
  GetConversationMessagesHandler,
  GetCustomerConversationsHandler,
  GetSellerConversationsHandler,
} from "@/features/messaging/application/queries/messaging.handler";

export function setupMessagingApplication(): void {
  if (commandBus.has(SendConversationMessageCommand)) return;

  commandBus.register(
    SendConversationMessageCommand,
    new SendConversationMessageHandler(
      new SendConversationMessageUseCase(messagingRepository),
    ),
  );
  commandBus.register(
    MarkConversationReadCommand,
    new MarkConversationReadHandler(
      new MarkConversationReadUseCase(messagingRepository),
    ),
  );
  commandBus.register(
    MarkMessagesDeliveredCommand,
    new MarkMessagesDeliveredHandler(
      new MarkMessagesDeliveredUseCase(messagingRepository),
    ),
  );
  commandBus.register(
    ToggleMessageDeleteCommand,
    new ToggleMessageDeleteHandler(
      new ToggleMessageDeleteUseCase(messagingRepository),
    ),
  );
  commandBus.register(
    MarkConversationArchiveCommand,
    new MarkConversationArchiveHandler(
      new MarkConversationArchiveUseCase(messagingRepository),
    ),
  );
  commandBus.register(
    MarkConversationDeleteCommand,
    new MarkConversationDeleteHandler(
      new MarkConversationDeleteUseCase(messagingRepository),
    ),
  );

  queryBus.register(
    GetCustomerConversationsQuery,
    new GetCustomerConversationsHandler(
      new FetchCustomerConversationsUseCase(messagingRepository),
    ),
  );
  queryBus.register(
    GetSellerConversationsQuery,
    new GetSellerConversationsHandler(
      new FetchSellerConversationsUseCase(messagingRepository),
    ),
  );
  queryBus.register(
    GetConversationHeaderQuery,
    new GetConversationHeaderHandler(
      new FetchConversationHeaderUseCase(messagingRepository),
    ),
  );
  queryBus.register(
    GetConversationMessagesQuery,
    new GetConversationMessagesHandler(
      new FetchConversationMessagesUseCase(messagingRepository),
    ),
  );
}
