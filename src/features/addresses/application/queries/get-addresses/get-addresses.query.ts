import type { IQuery } from "@/core/cqrs/query/i_query";
import type { CustomerAddressEntity } from "@/features/addresses/domain/entities/customer-address.entity";

export class GetAddressesQuery implements IQuery<CustomerAddressEntity[]> {
  readonly __resultType?: CustomerAddressEntity[];

  constructor(readonly customerId: string) {}
}
