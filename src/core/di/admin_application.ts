import { commandBus, queryBus } from "./service_locator";
import { AdminDataSource } from "@/features/admin/data/datasources/admin-data-source";
import { AdminRepositoryImpl } from "@/features/admin/data/repositories/admin.repository.impl";
import {
  CreateAdminCategoryUseCase,
  DeleteAdminUserUseCase,
  FetchAdminApplicationsUseCase,
  FetchAdminBusinessesUseCase,
  FetchAdminCategoriesUseCase,
  FetchAdminOrdersUseCase,
  FetchAdminReceiptUrlUseCase,
  FetchAdminSubscriptionPaymentsUseCase,
  FetchAdminUsersUseCase,
  FetchPlatformSummaryUseCase,
  ReviewApplicationUseCase,
  ReviewBusinessUseCase,
  ReviewSubscriptionPaymentUseCase,
  SetAdminCategoryActiveUseCase,
  SetUserSuspendedUseCase,
} from "@/features/admin/domain/usecases/admin-usecases";
import {
  CreateAdminCategoryCommand,
  DeleteAdminUserCommand,
  ReviewApplicationCommand,
  ReviewBusinessCommand,
  ReviewSubscriptionPaymentCommand,
  SetAdminCategoryActiveCommand,
  SetUserSuspendedCommand,
} from "@/features/admin/application/commands/admin.command";
import {
  CreateAdminCategoryHandler,
  DeleteAdminUserHandler,
  ReviewApplicationHandler,
  ReviewBusinessHandler,
  ReviewSubscriptionPaymentHandler,
  SetAdminCategoryActiveHandler,
  SetUserSuspendedHandler,
} from "@/features/admin/application/commands/admin.handler";
import {
  GetAdminApplicationsQuery,
  GetAdminBusinessesQuery,
  GetAdminCategoriesQuery,
  GetAdminOrdersQuery,
  GetAdminReceiptUrlQuery,
  GetAdminSubscriptionPaymentsQuery,
  GetAdminUsersQuery,
  GetPlatformSummaryQuery,
} from "@/features/admin/application/queries/admin.query";
import {
  GetAdminApplicationsHandler,
  GetAdminBusinessesHandler,
  GetAdminCategoriesHandler,
  GetAdminOrdersHandler,
  GetAdminReceiptUrlHandler,
  GetAdminSubscriptionPaymentsHandler,
  GetAdminUsersHandler,
  GetPlatformSummaryHandler,
} from "@/features/admin/application/queries/admin.handler";

export function setupAdminApplication(): void {
  if (commandBus.has(ReviewBusinessCommand)) return;
  const repository = new AdminRepositoryImpl(new AdminDataSource());

  commandBus.register(
    ReviewBusinessCommand,
    new ReviewBusinessHandler(new ReviewBusinessUseCase(repository)),
  );
  commandBus.register(
    ReviewApplicationCommand,
    new ReviewApplicationHandler(new ReviewApplicationUseCase(repository)),
  );
  commandBus.register(
    ReviewSubscriptionPaymentCommand,
    new ReviewSubscriptionPaymentHandler(
      new ReviewSubscriptionPaymentUseCase(repository),
    ),
  );
  commandBus.register(
    SetUserSuspendedCommand,
    new SetUserSuspendedHandler(new SetUserSuspendedUseCase(repository)),
  );
  commandBus.register(
    DeleteAdminUserCommand,
    new DeleteAdminUserHandler(new DeleteAdminUserUseCase(repository)),
  );
  commandBus.register(
    CreateAdminCategoryCommand,
    new CreateAdminCategoryHandler(new CreateAdminCategoryUseCase(repository)),
  );
  commandBus.register(
    SetAdminCategoryActiveCommand,
    new SetAdminCategoryActiveHandler(new SetAdminCategoryActiveUseCase(repository)),
  );

  queryBus.register(
    GetPlatformSummaryQuery,
    new GetPlatformSummaryHandler(new FetchPlatformSummaryUseCase(repository)),
  );
  queryBus.register(
    GetAdminBusinessesQuery,
    new GetAdminBusinessesHandler(new FetchAdminBusinessesUseCase(repository)),
  );
  queryBus.register(
    GetAdminOrdersQuery,
    new GetAdminOrdersHandler(new FetchAdminOrdersUseCase(repository)),
  );
  queryBus.register(
    GetAdminApplicationsQuery,
    new GetAdminApplicationsHandler(new FetchAdminApplicationsUseCase(repository)),
  );
  queryBus.register(
    GetAdminUsersQuery,
    new GetAdminUsersHandler(new FetchAdminUsersUseCase(repository)),
  );
  queryBus.register(
    GetAdminCategoriesQuery,
    new GetAdminCategoriesHandler(new FetchAdminCategoriesUseCase(repository)),
  );
  queryBus.register(
    GetAdminSubscriptionPaymentsQuery,
    new GetAdminSubscriptionPaymentsHandler(
      new FetchAdminSubscriptionPaymentsUseCase(repository),
    ),
  );
  queryBus.register(
    GetAdminReceiptUrlQuery,
    new GetAdminReceiptUrlHandler(new FetchAdminReceiptUrlUseCase(repository)),
  );
}
