import { RateLimitExceededError, ValidationError } from "@/core/errors/app-error";
import { AppRateLimits } from "@/core/network/rate-limiter";
import { isUuid } from "@/core/utils/is-uuid";
import type {
  FavoriteProductEntity,
  FavoriteStoreEntity,
} from "../entities/favorite.entity";
import type {
  FavoriteProductInput,
  FavoriteStoreInput,
} from "../inputs/favorite.inputs";
import type { IFavoritesRepository } from "../repositories/i-favorites.repository";

function assertCustomer(customerId: string): void {
  if (!isUuid(customerId)) throw ValidationError("Invalid customer account.");
}

function assertTarget(id: string, label: string): void {
  if (!isUuid(id)) throw ValidationError(`Invalid ${label}.`);
}

function assertRate(customerId: string): void {
  if (!AppRateLimits.sensitiveActions.tryRegister(`favorite:${customerId}`)) {
    throw RateLimitExceededError();
  }
}

export class FetchFavoriteStoresUseCase {
  constructor(private readonly repository: IFavoritesRepository) {}
  execute(customerId: string): Promise<FavoriteStoreEntity[]> {
    assertCustomer(customerId);
    return this.repository.fetchStores(customerId);
  }
}

export class FetchFavoriteProductsUseCase {
  constructor(private readonly repository: IFavoritesRepository) {}
  execute(customerId: string): Promise<FavoriteProductEntity[]> {
    assertCustomer(customerId);
    return this.repository.fetchProducts(customerId);
  }
}

export class IsProductFavoriteUseCase {
  constructor(private readonly repository: IFavoritesRepository) {}
  execute(customerId: string, productId: string): Promise<boolean> {
    assertCustomer(customerId);
    assertTarget(productId, "product");
    return this.repository.isFavorite(customerId, productId);
  }
}

export class AddFavoriteUseCase {
  constructor(private readonly repository: IFavoritesRepository) {}
  async execute(input: FavoriteProductInput): Promise<void> {
    assertCustomer(input.customerId);
    assertTarget(input.productId, "product");
    assertRate(input.customerId);
    await this.repository.addFavorite(input);
  }
}

export class RemoveFavoriteUseCase {
  constructor(private readonly repository: IFavoritesRepository) {}
  async execute(input: FavoriteProductInput): Promise<void> {
    assertCustomer(input.customerId);
    assertTarget(input.productId, "product");
    assertRate(input.customerId);
    await this.repository.removeFavorite(input);
  }
}

export class IsStoreFavoriteUseCase {
  constructor(private readonly repository: IFavoritesRepository) {}
  execute(customerId: string, businessId: string): Promise<boolean> {
    assertCustomer(customerId);
    assertTarget(businessId, "store");
    return this.repository.isStoreFavorite({ customerId, businessId });
  }
}

export class AddFavoriteStoreUseCase {
  constructor(private readonly repository: IFavoritesRepository) {}
  async execute(input: FavoriteStoreInput): Promise<void> {
    assertCustomer(input.customerId);
    assertTarget(input.businessId, "store");
    assertRate(input.customerId);
    await this.repository.addFavoriteStore(input);
  }
}

export class RemoveFavoriteStoreUseCase {
  constructor(private readonly repository: IFavoritesRepository) {}
  async execute(input: FavoriteStoreInput): Promise<void> {
    assertCustomer(input.customerId);
    assertTarget(input.businessId, "store");
    assertRate(input.customerId);
    await this.repository.removeFavoriteStore(input);
  }
}
