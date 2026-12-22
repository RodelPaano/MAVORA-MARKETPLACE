import { commandBus, queryBus } from "./service_locator";
import { SellerSubscriptionDataSource } from "@/features/subscription/data/datasources/seller-subscription-data-source";
import { SellerRenewalDataSource } from "@/features/subscription/data/datasources/seller-renewal-data-source";
import {
  SellerRenewalRepositoryImpl,
  SubscriptionRepositoryImpl,
} from "@/features/subscription/data/repositories/subscription.repository.impl";
import {
  FetchRenewalContextUseCase,
  FetchRenewalPlansUseCase,
  FetchSellerSubscriptionOverviewUseCase,
  SubmitRenewalRequestUseCase,
} from "@/features/subscription/domain/usecases/subscription-usecases";
import { SubmitRenewalCommand } from "@/features/subscription/application/commands/submit-renewal.command";
import { SubmitRenewalHandler } from "@/features/subscription/application/commands/submit-renewal.handler";
import {
  GetRenewalContextQuery,
  GetRenewalPlansQuery,
  GetSellerSubscriptionOverviewQuery,
} from "@/features/subscription/application/queries/subscription.query";
import {
  GetRenewalContextHandler,
  GetRenewalPlansHandler,
  GetSellerSubscriptionOverviewHandler,
} from "@/features/subscription/application/queries/subscription.handler";

export function setupSubscriptionApplication(): void {
  if (commandBus.has(SubmitRenewalCommand)) return;
  const subscriptionRepository = new SubscriptionRepositoryImpl(
    new SellerSubscriptionDataSource(),
  );
  const renewalRepository = new SellerRenewalRepositoryImpl(
    new SellerRenewalDataSource(),
  );
  commandBus.register(
    SubmitRenewalCommand,
    new SubmitRenewalHandler(new SubmitRenewalRequestUseCase(renewalRepository)),
  );
  queryBus.register(
    GetSellerSubscriptionOverviewQuery,
    new GetSellerSubscriptionOverviewHandler(
      new FetchSellerSubscriptionOverviewUseCase(subscriptionRepository),
    ),
  );
  queryBus.register(
    GetRenewalPlansQuery,
    new GetRenewalPlansHandler(new FetchRenewalPlansUseCase(renewalRepository)),
  );
  queryBus.register(
    GetRenewalContextQuery,
    new GetRenewalContextHandler(new FetchRenewalContextUseCase(renewalRepository)),
  );
}
