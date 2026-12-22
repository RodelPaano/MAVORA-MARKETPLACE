import type { IQuery } from "@/core/cqrs/query/i_query";
import type {
  RenewalContextEntity,
  RenewalPlanEntity,
  SellerSubscriptionEntity,
} from "@/features/subscription/domain/entities/seller-subscription.entity";

export class GetSellerSubscriptionOverviewQuery
  implements IQuery<SellerSubscriptionEntity[]>
{
  readonly __resultType?: SellerSubscriptionEntity[];
}

export class GetRenewalPlansQuery implements IQuery<RenewalPlanEntity[]> {
  readonly __resultType?: RenewalPlanEntity[];
}

export class GetRenewalContextQuery implements IQuery<RenewalContextEntity> {
  readonly __resultType?: RenewalContextEntity;
}
