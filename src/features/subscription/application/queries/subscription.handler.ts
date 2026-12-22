import type { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import type {
  RenewalContextEntity,
  RenewalPlanEntity,
  SellerSubscriptionEntity,
} from "@/features/subscription/domain/entities/seller-subscription.entity";
import type {
  FetchRenewalContextUseCase,
  FetchRenewalPlansUseCase,
  FetchSellerSubscriptionOverviewUseCase,
} from "@/features/subscription/domain/usecases/subscription-usecases";
import type {
  GetRenewalContextQuery,
  GetRenewalPlansQuery,
  GetSellerSubscriptionOverviewQuery,
} from "./subscription.query";

export class GetSellerSubscriptionOverviewHandler
  implements IQueryHandler<GetSellerSubscriptionOverviewQuery, SellerSubscriptionEntity[]>
{
  constructor(private readonly useCase: FetchSellerSubscriptionOverviewUseCase) {}
  handle(): Promise<SellerSubscriptionEntity[]> {
    return this.useCase.execute();
  }
}

export class GetRenewalPlansHandler
  implements IQueryHandler<GetRenewalPlansQuery, RenewalPlanEntity[]>
{
  constructor(private readonly useCase: FetchRenewalPlansUseCase) {}
  handle(): Promise<RenewalPlanEntity[]> {
    return this.useCase.execute();
  }
}

export class GetRenewalContextHandler
  implements IQueryHandler<GetRenewalContextQuery, RenewalContextEntity>
{
  constructor(private readonly useCase: FetchRenewalContextUseCase) {}
  handle(): Promise<RenewalContextEntity> {
    return this.useCase.execute();
  }
}
