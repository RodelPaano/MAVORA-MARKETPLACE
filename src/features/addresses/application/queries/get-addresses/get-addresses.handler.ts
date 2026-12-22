import type { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import type { CustomerAddressEntity } from "@/features/addresses/domain/entities/customer-address.entity";
import type { FetchAddressesUseCase } from "@/features/addresses/domain/usecases/address-usecases";
import type { GetAddressesQuery } from "./get-addresses.query";

export class GetAddressesHandler
  implements IQueryHandler<GetAddressesQuery, CustomerAddressEntity[]>
{
  constructor(private readonly useCase: FetchAddressesUseCase) {}

  handle(query: GetAddressesQuery): Promise<CustomerAddressEntity[]> {
    return this.useCase.execute(query.customerId);
  }
}
