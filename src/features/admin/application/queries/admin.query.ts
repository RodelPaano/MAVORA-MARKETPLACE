import type { IQuery } from "@/core/cqrs/query/i_query";
import type {
  AdminApplicationEntity,
  AdminBusinessEntity,
  AdminCategoryEntity,
  AdminOrderEntity,
  AdminSubscriptionPaymentEntity,
  AdminUserEntity,
  PlatformSummaryEntity,
} from "@/features/admin/domain/entities/admin.entity";
import type { PlatformSummaryRangeInput } from "@/features/admin/domain/inputs/admin.inputs";

export class GetPlatformSummaryQuery
  implements IQuery<PlatformSummaryEntity | null>
{
  readonly __resultType?: PlatformSummaryEntity | null;
  constructor(readonly input: PlatformSummaryRangeInput) {}
}

export class GetAdminBusinessesQuery implements IQuery<AdminBusinessEntity[]> {
  readonly __resultType?: AdminBusinessEntity[];
}

export class GetAdminOrdersQuery implements IQuery<AdminOrderEntity[]> {
  readonly __resultType?: AdminOrderEntity[];
}

export class GetAdminApplicationsQuery implements IQuery<AdminApplicationEntity[]> {
  readonly __resultType?: AdminApplicationEntity[];
}

export class GetAdminUsersQuery implements IQuery<AdminUserEntity[]> {
  readonly __resultType?: AdminUserEntity[];
}

export class GetAdminCategoriesQuery implements IQuery<AdminCategoryEntity[]> {
  readonly __resultType?: AdminCategoryEntity[];
}

export class GetAdminSubscriptionPaymentsQuery
  implements IQuery<AdminSubscriptionPaymentEntity[]>
{
  readonly __resultType?: AdminSubscriptionPaymentEntity[];
}

export class GetAdminReceiptUrlQuery implements IQuery<string> {
  readonly __resultType?: string;
  constructor(readonly storagePath: string) {}
}
