import { commandBus, queryBus } from "./service_locator";
import { CartItemDataSourceImpl } from "@/features/cart/data/datasources/cart-item-data-source.impl";
import { CartRepositoryImpl } from "@/features/cart/data/repositories/cart.repository.impl";
import { AddCartItemUseCase } from "@/features/cart/domain/usecases/add-cart-item.usecase";
import { DeleteCartItemUseCase } from "@/features/cart/domain/usecases/delete-cart-item.usecase";
import { FetchCartsUseCase } from "@/features/cart/domain/usecases/fetch-carts.usecase";
import { UpdateCartItemUseCase } from "@/features/cart/domain/usecases/update-cart-item.usecase";
import {
  AddCartItemCommand,
  DeleteCartItemCommand,
  UpdateCartItemCommand,
} from "@/features/cart/application/commands/cart.command";
import {
  AddCartItemHandler,
  DeleteCartItemHandler,
  UpdateCartItemHandler,
} from "@/features/cart/application/commands/cart.handler";
import { GetCustomerCartsQuery } from "@/features/cart/application/queries/cart.query";
import { GetCustomerCartsHandler } from "@/features/cart/application/queries/cart.handler";
import { CheckoutDataSource } from "@/features/cart/data/datasources/checkout-data-source";
import { CheckoutRepositoryImpl } from "@/features/cart/data/repositories/checkout.repository.impl";
import {
  FetchCheckoutDetailsUseCase,
  PlaceCustomerOrderUseCase,
} from "@/features/cart/domain/usecases/checkout-usecases";
import { PlaceCustomerOrderCommand } from "@/features/cart/application/commands/checkout.command";
import { PlaceCustomerOrderHandler } from "@/features/cart/application/commands/checkout.handler";
import { GetCheckoutDetailsQuery } from "@/features/cart/application/queries/checkout.query";
import { GetCheckoutDetailsHandler } from "@/features/cart/application/queries/checkout.handler";

export function setupCartApplication(): void {
  if (commandBus.has(AddCartItemCommand)) return;
  const repository = new CartRepositoryImpl(new CartItemDataSourceImpl());
  commandBus.register(
    AddCartItemCommand,
    new AddCartItemHandler(new AddCartItemUseCase(repository)),
  );
  commandBus.register(
    UpdateCartItemCommand,
    new UpdateCartItemHandler(new UpdateCartItemUseCase(repository)),
  );
  commandBus.register(
    DeleteCartItemCommand,
    new DeleteCartItemHandler(new DeleteCartItemUseCase(repository)),
  );
  queryBus.register(
    GetCustomerCartsQuery,
    new GetCustomerCartsHandler(new FetchCartsUseCase(repository)),
  );

  const checkoutRepository = new CheckoutRepositoryImpl(new CheckoutDataSource());
  commandBus.register(
    PlaceCustomerOrderCommand,
    new PlaceCustomerOrderHandler(
      new PlaceCustomerOrderUseCase(checkoutRepository),
    ),
  );
  queryBus.register(
    GetCheckoutDetailsQuery,
    new GetCheckoutDetailsHandler(
      new FetchCheckoutDetailsUseCase(checkoutRepository),
    ),
  );
}
