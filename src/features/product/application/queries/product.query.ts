import type { IQuery } from "@/core/cqrs/query/i_query";
import type {
  MarketplaceFeedEntity,
  ProductDetailsEntity,
  ProductEntity,
} from "@/features/product/domain/entities/product_entity";
import type { SearchProductsInput } from "@/features/product/domain/inputs/product_inputs";

export class SearchProductsQuery implements IQuery<ProductEntity[]> {
  readonly __resultType?: ProductEntity[];
  constructor(readonly input: SearchProductsInput = {}) {}
}

export class GetMarketplaceFeedQuery
  implements IQuery<MarketplaceFeedEntity | null>
{
  readonly __resultType?: MarketplaceFeedEntity | null;
  constructor(readonly seed: string) {}
}

export class GetProductDetailsQuery
  implements IQuery<ProductDetailsEntity | null>
{
  readonly __resultType?: ProductDetailsEntity | null;
  constructor(readonly productId: string) {}
}
