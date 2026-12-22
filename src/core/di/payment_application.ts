import { commandBus, queryBus } from "./service_locator";
import { PaymentMethodDataSource } from "@/features/payment/data/datasources/payment-method-data-source";
import { PaymentMethodRepositoryImpl } from "@/features/payment/data/repositories/payment-method.repository.impl";
import {
  CreateBusinessPaymentMethodUseCase,
  DeleteBusinessPaymentMethodUseCase,
  FetchBusinessBranchesUseCase,
  FetchBusinessPaymentMethodsUseCase,
  FetchSellerPaymentBusinessesUseCase,
  SetBusinessCashOnDeliveryUseCase,
  SetBusinessDeliveryEnabledUseCase,
  UpdateBusinessPaymentMethodUseCase,
} from "@/features/payment/domain/usecases/payment-method-usecases";
import {
  CreatePaymentMethodCommand,
  DeletePaymentMethodCommand,
  SetCashOnDeliveryCommand,
  SetDeliveryEnabledCommand,
  UpdatePaymentMethodCommand,
} from "@/features/payment/application/commands/payment-method.command";
import {
  CreatePaymentMethodHandler,
  DeletePaymentMethodHandler,
  SetCashOnDeliveryHandler,
  SetDeliveryEnabledHandler,
  UpdatePaymentMethodHandler,
} from "@/features/payment/application/commands/payment-method.handler";
import {
  GetBusinessBranchesQuery,
  GetBusinessPaymentMethodsQuery,
  GetSellerPaymentBusinessesQuery,
} from "@/features/payment/application/queries/payment-method.query";
import {
  GetBusinessBranchesHandler,
  GetBusinessPaymentMethodsHandler,
  GetSellerPaymentBusinessesHandler,
} from "@/features/payment/application/queries/payment-method.handler";

export function setupPaymentApplication(): void {
  if (commandBus.has(SetDeliveryEnabledCommand)) return;
  const repository = new PaymentMethodRepositoryImpl(new PaymentMethodDataSource());
  commandBus.register(
    SetDeliveryEnabledCommand,
    new SetDeliveryEnabledHandler(new SetBusinessDeliveryEnabledUseCase(repository)),
  );
  commandBus.register(
    SetCashOnDeliveryCommand,
    new SetCashOnDeliveryHandler(new SetBusinessCashOnDeliveryUseCase(repository)),
  );
  commandBus.register(
    CreatePaymentMethodCommand,
    new CreatePaymentMethodHandler(new CreateBusinessPaymentMethodUseCase(repository)),
  );
  commandBus.register(
    UpdatePaymentMethodCommand,
    new UpdatePaymentMethodHandler(new UpdateBusinessPaymentMethodUseCase(repository)),
  );
  commandBus.register(
    DeletePaymentMethodCommand,
    new DeletePaymentMethodHandler(new DeleteBusinessPaymentMethodUseCase(repository)),
  );
  queryBus.register(
    GetSellerPaymentBusinessesQuery,
    new GetSellerPaymentBusinessesHandler(
      new FetchSellerPaymentBusinessesUseCase(repository),
    ),
  );
  queryBus.register(
    GetBusinessBranchesQuery,
    new GetBusinessBranchesHandler(new FetchBusinessBranchesUseCase(repository)),
  );
  queryBus.register(
    GetBusinessPaymentMethodsQuery,
    new GetBusinessPaymentMethodsHandler(
      new FetchBusinessPaymentMethodsUseCase(repository),
    ),
  );
}
