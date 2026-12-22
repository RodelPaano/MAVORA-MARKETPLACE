import type { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
import type {
  MarketplaceFeedEntity,
  ProductDetailsEntity,
  ProductEntity,
} from "@/features/product/domain/entities/product_entity";
import type { GetMarketplaceFeedUseCase } from "@/features/product/domain/usecases/query/get_marketplace_feed_usecase";
import type { GetProductDetailsUseCase } from "@/features/product/domain/usecases/query/get_product_details_usecase";
import type { SearchProductsUseCase } from "@/features/product/domain/usecases/query/search_products_usecase";
import type {
  GetMarketplaceFeedQuery,
  GetProductDetailsQuery,
  SearchProductsQuery,
} from "./product.query";

export class SearchProductsHandler
  implements IQueryHandler<SearchProductsQuery, ProductEntity[]>
{
  constructor(private readonly useCase: SearchProductsUseCase) {}
  handle(query: SearchProductsQuery): Promise<ProductEntity[]> {
    return this.useCase.execute(query.input);
  }
}

export class GetMarketplaceFeedHandler
  implements IQueryHandler<GetMarketplaceFeedQuery, MarketplaceFeedEntity | null>
{
  constructor(private readonly useCase: GetMarketplaceFeedUseCase) {}
  handle(query: GetMarketplaceFeedQuery): Promise<MarketplaceFeedEntity | null> {
    return this.useCase.execute(query.seed);
  }
}

export class GetProductDetailsHandler
  implements IQueryHandler<GetProductDetailsQuery, ProductDetailsEntity | null>
{
  constructor(private readonly useCase: GetProductDetailsUseCase) {}
  handle(query: GetProductDetailsQuery): Promise<ProductDetailsEntity | null> {
    return this.useCase.execute(query.productId);
  }
}
