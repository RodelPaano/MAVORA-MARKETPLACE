import type { ICommand } from "@/core/cqrs/command/i_command";
import type { PaymentMethodInput } from "@/features/payment/domain/inputs/payment-method.inputs";

export class SetDeliveryEnabledCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(
    readonly businessId: string,
    readonly ownerId: string,
    readonly enabled: boolean,
  ) {}
}

export class SetCashOnDeliveryCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(
    readonly businessId: string,
    readonly ownerId: string,
    readonly enabled: boolean,
  ) {}
}

export class CreatePaymentMethodCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(
    readonly businessId: string,
    readonly input: PaymentMethodInput,
  ) {}
}

export class UpdatePaymentMethodCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(
    readonly methodId: string,
    readonly businessId: string,
    readonly input: PaymentMethodInput,
  ) {}
}

export class DeletePaymentMethodCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(
    readonly methodId: string,
    readonly businessId: string,
  ) {}
}
