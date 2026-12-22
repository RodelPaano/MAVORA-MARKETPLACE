import { ProductDataSourceImp } from "@/features/product/data/datasources/product_data_sources_Imp";
import { ProductRepositoryImpl } from "@/features/product/data/repositories/product_repository_impl";
import { AddProductToCartUseCase } from "@/features/product/domain/usecases/command/add_product_to_cart_usecase";
import { GetMarketplaceFeedUseCase } from "@/features/product/domain/usecases/query/get_marketplace_feed_usecase";
import { GetProductDetailsUseCase } from "@/features/product/domain/usecases/query/get_product_details_usecase";
import { SearchProductsUseCase } from "@/features/product/domain/usecases/query/search_products_usecase";

const productDataSource = new ProductDataSourceImp();

export const productRepository = new ProductRepositoryImpl(productDataSource);

export const productUseCases = {
  searchProducts: new SearchProductsUseCase(productRepository),
  getMarketplaceFeed: new GetMarketplaceFeedUseCase(productRepository),
  getProductDetails: new GetProductDetailsUseCase(productRepository),
  addToCart: new AddProductToCartUseCase(productRepository),
};
