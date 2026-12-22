import { commandBus, queryBus } from "./service_locator";
import { FavoritesDataSource } from "@/features/favorites/data/datasources/favorites-data-source";
import { FavoritesRepositoryImpl } from "@/features/favorites/data/repositories/favorites.repository.impl";
import {
  AddFavoriteStoreUseCase,
  AddFavoriteUseCase,
  FetchFavoriteProductsUseCase,
  FetchFavoriteStoresUseCase,
  IsProductFavoriteUseCase,
  IsStoreFavoriteUseCase,
  RemoveFavoriteStoreUseCase,
  RemoveFavoriteUseCase,
} from "@/features/favorites/domain/usecases/favorite-usecases";
import {
  AddFavoriteCommand,
  AddFavoriteStoreCommand,
  RemoveFavoriteCommand,
  RemoveFavoriteStoreCommand,
} from "@/features/favorites/application/commands/favorite-command";
import {
  AddFavoriteHandler,
  AddFavoriteStoreHandler,
  RemoveFavoriteHandler,
  RemoveFavoriteStoreHandler,
} from "@/features/favorites/application/commands/favorite-command.handler";
import {
  GetFavoriteProductsQuery,
  GetFavoriteStoresQuery,
  IsProductFavoriteQuery,
  IsStoreFavoriteQuery,
} from "@/features/favorites/application/queries/favorite-query";
import {
  GetFavoriteProductsHandler,
  GetFavoriteStoresHandler,
  IsProductFavoriteHandler,
  IsStoreFavoriteHandler,
} from "@/features/favorites/application/queries/favorite-query.handler";

export function setupFavoritesApplication(): void {
  if (commandBus.has(AddFavoriteCommand)) return;
  const repository = new FavoritesRepositoryImpl(new FavoritesDataSource());

  commandBus.register(
    AddFavoriteCommand,
    new AddFavoriteHandler(new AddFavoriteUseCase(repository)),
  );
  commandBus.register(
    RemoveFavoriteCommand,
    new RemoveFavoriteHandler(new RemoveFavoriteUseCase(repository)),
  );
  commandBus.register(
    AddFavoriteStoreCommand,
    new AddFavoriteStoreHandler(new AddFavoriteStoreUseCase(repository)),
  );
  commandBus.register(
    RemoveFavoriteStoreCommand,
    new RemoveFavoriteStoreHandler(new RemoveFavoriteStoreUseCase(repository)),
  );
  queryBus.register(
    GetFavoriteStoresQuery,
    new GetFavoriteStoresHandler(new FetchFavoriteStoresUseCase(repository)),
  );
  queryBus.register(
    GetFavoriteProductsQuery,
    new GetFavoriteProductsHandler(new FetchFavoriteProductsUseCase(repository)),
  );
  queryBus.register(
    IsProductFavoriteQuery,
    new IsProductFavoriteHandler(new IsProductFavoriteUseCase(repository)),
  );
  queryBus.register(
    IsStoreFavoriteQuery,
    new IsStoreFavoriteHandler(new IsStoreFavoriteUseCase(repository)),
  );
}
