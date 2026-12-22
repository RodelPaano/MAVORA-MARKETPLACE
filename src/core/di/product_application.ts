import { commandBus, queryBus } from "./service_locator";
import { productRepository, productUseCases } from "./product_usecases";
import { AddProductToCartCommand } from "@/features/product/application/commands/product.command";
import { AddProductToCartHandler } from "@/features/product/application/commands/product.handler";
import {
  GetMarketplaceFeedQuery,
  GetProductDetailsQuery,
  SearchProductsQuery,
} from "@/features/product/application/queries/product.query";
import {
  GetMarketplaceFeedHandler,
  GetProductDetailsHandler,
  SearchProductsHandler,
} from "@/features/product/application/queries/product.handler";

export function setupProductApplication(): void {
  if (commandBus.has(AddProductToCartCommand)) return;
  void productRepository;
  commandBus.register(
    AddProductToCartCommand,
    new AddProductToCartHandler(productUseCases.addToCart),
  );
  queryBus.register(
    SearchProductsQuery,
    new SearchProductsHandler(productUseCases.searchProducts),
  );
  queryBus.register(
    GetMarketplaceFeedQuery,
    new GetMarketplaceFeedHandler(productUseCases.getMarketplaceFeed),
  );
  queryBus.register(
    GetProductDetailsQuery,
    new GetProductDetailsHandler(productUseCases.getProductDetails),
  );
}
