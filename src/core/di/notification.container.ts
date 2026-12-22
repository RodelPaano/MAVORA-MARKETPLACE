import { commandBus, queryBus } from "./service_locator";

// DataSources
import { NotificationDataSourceImpl } from "@/features/notification/data/datasources/supabase-notification-data-source";

// Repositories
import { NotificationRepositoryImpl } from "@/features/notification/data/repositories/notification.repository.impl";

// UseCases - Commands
import { MarkNotificationReadUseCase } from "@/features/notification/domain/usecases/commands/mark-notification-read.use-case";
import { MarkAllReadUseCase } from "@/features/notification/domain/usecases/commands/mark-all-read.use-case";

// UseCases - Queries
import { GetNotificationsUseCase } from "@/features/notification/domain/usecases/queries/get-notifications.use-case";
import { GetUnreadCountUseCase } from "@/features/notification/domain/usecases/queries/get-unread-count.use-case";

// Handlers - Commands
import { MarkReadHandler } from "@/features/notification/application/commands/mark-read/mark-read.handler";
import { MarkAllReadHandler } from "@/features/notification/application/commands/mark-all-read/mark-all-read.handler";

// Handlers - Queries
import { GetNotificationsHandler } from "@/features/notification/application/queries/get-notifications/get-notifications.handler";
import { GetUnreadCountHandler } from "@/features/notification/application/queries/get-unread-count/get-unread-count.handler";

// Commands / Queries
import { MarkReadCommand } from "@/features/notification/application/commands/mark-read/mark-read.command";
import { MarkAllReadCommand } from "@/features/notification/application/commands/mark-all-read/mark-all-read.command";
import { GetNotificationsQuery } from "@/features/notification/application/queries/get-notifications/get-notifications.query";
import { GetUnreadCountQuery } from "@/features/notification/application/queries/get-unread-count/get-unread-count.query";

// Instantiate dependencies
const notificationDataSource = new NotificationDataSourceImpl();
const notificationRepository = new NotificationRepositoryImpl(
  notificationDataSource,
);

// Command UseCases
export const markNotificationReadUseCase = new MarkNotificationReadUseCase(
  notificationRepository,
);
export const markAllReadUseCase = new MarkAllReadUseCase(notificationRepository);

// Query UseCases
export const getNotificationsUseCase = new GetNotificationsUseCase(
  notificationRepository,
);
export const getUnreadCountUseCase = new GetUnreadCountUseCase(
  notificationRepository,
);

// Command Handlers
const markReadHandler = new MarkReadHandler(markNotificationReadUseCase);
const markAllReadHandler = new MarkAllReadHandler(markAllReadUseCase);

// Query Handlers
const getNotificationsHandler = new GetNotificationsHandler(
  getNotificationsUseCase,
);
const getUnreadCountHandler = new GetUnreadCountHandler(getUnreadCountUseCase);

// Register handlers
export function setupNotificationContainer() {
  if (commandBus.has(MarkReadCommand)) return;

  // Command Handlers
  commandBus.register(MarkReadCommand, markReadHandler);
  commandBus.register(MarkAllReadCommand, markAllReadHandler);

  // Query Handlers
  queryBus.register(GetNotificationsQuery, getNotificationsHandler);
  queryBus.register(GetUnreadCountQuery, getUnreadCountHandler);
}
