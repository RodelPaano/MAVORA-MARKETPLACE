import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type {
  CreateBusinessPaymentMethodUseCase,
  DeleteBusinessPaymentMethodUseCase,
  SetBusinessCashOnDeliveryUseCase,
  SetBusinessDeliveryEnabledUseCase,
  UpdateBusinessPaymentMethodUseCase,
} from "@/features/payment/domain/usecases/payment-method-usecases";
import type {
  CreatePaymentMethodCommand,
  DeletePaymentMethodCommand,
  SetCashOnDeliveryCommand,
  SetDeliveryEnabledCommand,
  UpdatePaymentMethodCommand,
} from "./payment-method.command";

export class SetDeliveryEnabledHandler
  implements ICommandHandler<SetDeliveryEnabledCommand, void>
{
  constructor(private readonly useCase: SetBusinessDeliveryEnabledUseCase) {}
  handle(command: SetDeliveryEnabledCommand): Promise<void> {
    return this.useCase.execute(command.businessId, command.ownerId, command.enabled);
  }
}

export class SetCashOnDeliveryHandler
  implements ICommandHandler<SetCashOnDeliveryCommand, void>
{
  constructor(private readonly useCase: SetBusinessCashOnDeliveryUseCase) {}
  handle(command: SetCashOnDeliveryCommand): Promise<void> {
    return this.useCase.execute(command.businessId, command.ownerId, command.enabled);
  }
}

export class CreatePaymentMethodHandler
  implements ICommandHandler<CreatePaymentMethodCommand, void>
{
  constructor(private readonly useCase: CreateBusinessPaymentMethodUseCase) {}
  handle(command: CreatePaymentMethodCommand): Promise<void> {
    return this.useCase.execute(command.businessId, command.input);
  }
}

export class UpdatePaymentMethodHandler
  implements ICommandHandler<UpdatePaymentMethodCommand, void>
{
  constructor(private readonly useCase: UpdateBusinessPaymentMethodUseCase) {}
  handle(command: UpdatePaymentMethodCommand): Promise<void> {
    return this.useCase.execute(command.methodId, command.businessId, command.input);
  }
}

export class DeletePaymentMethodHandler
  implements ICommandHandler<DeletePaymentMethodCommand, void>
{
  constructor(private readonly useCase: DeleteBusinessPaymentMethodUseCase) {}
  handle(command: DeletePaymentMethodCommand): Promise<void> {
    return this.useCase.execute(command.methodId, command.businessId);
  }
}
