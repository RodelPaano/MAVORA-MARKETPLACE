import type { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import type {
  BusinessPaymentMethodEntity,
  SellerBranchFulfillmentEntity,
  SellerPaymentBusinessEntity,
} from "@/features/payment/domain/entities/payment-method.entity";
import type {
  FetchBusinessBranchesUseCase,
  FetchBusinessPaymentMethodsUseCase,
  FetchSellerPaymentBusinessesUseCase,
} from "@/features/payment/domain/usecases/payment-method-usecases";
import type {
  GetBusinessBranchesQuery,
  GetBusinessPaymentMethodsQuery,
  GetSellerPaymentBusinessesQuery,
} from "./payment-method.query";

export class GetSellerPaymentBusinessesHandler
  implements IQueryHandler<GetSellerPaymentBusinessesQuery, SellerPaymentBusinessEntity[]>
{
  constructor(private readonly useCase: FetchSellerPaymentBusinessesUseCase) {}
  handle(query: GetSellerPaymentBusinessesQuery): Promise<SellerPaymentBusinessEntity[]> {
    return this.useCase.execute(query.ownerId);
  }
}

export class GetBusinessBranchesHandler
  implements IQueryHandler<GetBusinessBranchesQuery, SellerBranchFulfillmentEntity[]>
{
  constructor(private readonly useCase: FetchBusinessBranchesUseCase) {}
  handle(query: GetBusinessBranchesQuery): Promise<SellerBranchFulfillmentEntity[]> {
    return this.useCase.execute(query.businessId);
  }
}

export class GetBusinessPaymentMethodsHandler
  implements IQueryHandler<GetBusinessPaymentMethodsQuery, BusinessPaymentMethodEntity[]>
{
  constructor(private readonly useCase: FetchBusinessPaymentMethodsUseCase) {}
  handle(query: GetBusinessPaymentMethodsQuery): Promise<BusinessPaymentMethodEntity[]> {
    return this.useCase.execute(query.businessId);
  }
}
