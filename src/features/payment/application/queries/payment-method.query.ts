import type { IQuery } from "@/core/cqrs/query/i_query";
import type {
  BusinessPaymentMethodEntity,
  SellerBranchFulfillmentEntity,
  SellerPaymentBusinessEntity,
} from "@/features/payment/domain/entities/payment-method.entity";

export class GetSellerPaymentBusinessesQuery
  implements IQuery<SellerPaymentBusinessEntity[]>
{
  readonly __resultType?: SellerPaymentBusinessEntity[];
  constructor(readonly ownerId: string) {}
}

export class GetBusinessBranchesQuery
  implements IQuery<SellerBranchFulfillmentEntity[]>
{
  readonly __resultType?: SellerBranchFulfillmentEntity[];
  constructor(readonly businessId: string) {}
}

export class GetBusinessPaymentMethodsQuery
  implements IQuery<BusinessPaymentMethodEntity[]>
{
  readonly __resultType?: BusinessPaymentMethodEntity[];
  constructor(readonly businessId: string) {}
}
