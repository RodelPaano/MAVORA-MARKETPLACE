import type { ICommand } from "@/core/cqrs/command/i_command";
import type {
  ReviewBusinessInput,
  ReviewSellerApplicationInput,
  ReviewSubscriptionPaymentInput,
} from "@/features/admin/domain/inputs/admin.inputs";

export class ReviewBusinessCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: ReviewBusinessInput) {}
}

export class ReviewApplicationCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: ReviewSellerApplicationInput) {}
}

export class ReviewSubscriptionPaymentCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: ReviewSubscriptionPaymentInput) {}
}

export class SetUserSuspendedCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly userId: string, readonly suspended: boolean) {}
}

export class DeleteAdminUserCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly userId: string) {}
}

export class CreateAdminCategoryCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly name: string) {}
}

export class SetAdminCategoryActiveCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly categoryId: string, readonly isActive: boolean) {}
}
