import type { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import type {
  AdminApplicationEntity,
  AdminBusinessEntity,
  AdminCategoryEntity,
  AdminOrderEntity,
  AdminSubscriptionPaymentEntity,
  AdminUserEntity,
  PlatformSummaryEntity,
} from "@/features/admin/domain/entities/admin.entity";
import type {
  FetchAdminApplicationsUseCase,
  FetchAdminBusinessesUseCase,
  FetchAdminCategoriesUseCase,
  FetchAdminOrdersUseCase,
  FetchAdminReceiptUrlUseCase,
  FetchAdminSubscriptionPaymentsUseCase,
  FetchAdminUsersUseCase,
  FetchPlatformSummaryUseCase,
} from "@/features/admin/domain/usecases/admin-usecases";
import type {
  GetAdminApplicationsQuery,
  GetAdminBusinessesQuery,
  GetAdminCategoriesQuery,
  GetAdminOrdersQuery,
  GetAdminReceiptUrlQuery,
  GetAdminSubscriptionPaymentsQuery,
  GetAdminUsersQuery,
  GetPlatformSummaryQuery,
} from "./admin.query";

export class GetPlatformSummaryHandler
  implements IQueryHandler<GetPlatformSummaryQuery, PlatformSummaryEntity | null>
{
  constructor(private readonly useCase: FetchPlatformSummaryUseCase) {}
  handle(query: GetPlatformSummaryQuery): Promise<PlatformSummaryEntity | null> {
    return this.useCase.execute(query.input);
  }
}

export class GetAdminBusinessesHandler
  implements IQueryHandler<GetAdminBusinessesQuery, AdminBusinessEntity[]>
{
  constructor(private readonly useCase: FetchAdminBusinessesUseCase) {}
  handle(): Promise<AdminBusinessEntity[]> {
    return this.useCase.execute();
  }
}

export class GetAdminOrdersHandler
  implements IQueryHandler<GetAdminOrdersQuery, AdminOrderEntity[]>
{
  constructor(private readonly useCase: FetchAdminOrdersUseCase) {}
  handle(): Promise<AdminOrderEntity[]> {
    return this.useCase.execute();
  }
}

export class GetAdminApplicationsHandler
  implements IQueryHandler<GetAdminApplicationsQuery, AdminApplicationEntity[]>
{
  constructor(private readonly useCase: FetchAdminApplicationsUseCase) {}
  handle(): Promise<AdminApplicationEntity[]> {
    return this.useCase.execute();
  }
}

export class GetAdminUsersHandler
  implements IQueryHandler<GetAdminUsersQuery, AdminUserEntity[]>
{
  constructor(private readonly useCase: FetchAdminUsersUseCase) {}
  handle(): Promise<AdminUserEntity[]> {
    return this.useCase.execute();
  }
}

export class GetAdminCategoriesHandler
  implements IQueryHandler<GetAdminCategoriesQuery, AdminCategoryEntity[]>
{
  constructor(private readonly useCase: FetchAdminCategoriesUseCase) {}
  handle(): Promise<AdminCategoryEntity[]> {
    return this.useCase.execute();
  }
}

export class GetAdminSubscriptionPaymentsHandler
  implements IQueryHandler<GetAdminSubscriptionPaymentsQuery, AdminSubscriptionPaymentEntity[]>
{
  constructor(private readonly useCase: FetchAdminSubscriptionPaymentsUseCase) {}
  handle(): Promise<AdminSubscriptionPaymentEntity[]> {
    return this.useCase.execute();
  }
}

export class GetAdminReceiptUrlHandler
  implements IQueryHandler<GetAdminReceiptUrlQuery, string>
{
  constructor(private readonly useCase: FetchAdminReceiptUrlUseCase) {}
  handle(query: GetAdminReceiptUrlQuery): Promise<string> {
    return this.useCase.execute(query.storagePath);
  }
}
