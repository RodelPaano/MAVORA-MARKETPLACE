import type { IQuery } from "@/core/cqrs/query/i_query";
import type { CheckoutDetailsEntity } from "@/features/cart/domain/entities/checkout.entity";
import type { FetchCheckoutDetailsInput } from "@/features/cart/domain/inputs/checkout.inputs";

export class GetCheckoutDetailsQuery
  implements IQuery<CheckoutDetailsEntity>
{
  readonly __resultType?: CheckoutDetailsEntity;
  constructor(readonly input: FetchCheckoutDetailsInput) {}
}
