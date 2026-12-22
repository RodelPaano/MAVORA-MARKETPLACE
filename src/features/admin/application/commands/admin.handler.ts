import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type {
  CreateAdminCategoryUseCase,
  DeleteAdminUserUseCase,
  ReviewApplicationUseCase,
  ReviewBusinessUseCase,
  ReviewSubscriptionPaymentUseCase,
  SetAdminCategoryActiveUseCase,
  SetUserSuspendedUseCase,
} from "@/features/admin/domain/usecases/admin-usecases";
import type {
  CreateAdminCategoryCommand,
  DeleteAdminUserCommand,
  ReviewApplicationCommand,
  ReviewBusinessCommand,
  ReviewSubscriptionPaymentCommand,
  SetAdminCategoryActiveCommand,
  SetUserSuspendedCommand,
} from "./admin.command";

export class ReviewBusinessHandler implements ICommandHandler<ReviewBusinessCommand, void> {
  constructor(private readonly useCase: ReviewBusinessUseCase) {}
  handle(command: ReviewBusinessCommand): Promise<void> {
    return this.useCase.execute(command.input);
  }
}

export class ReviewApplicationHandler
  implements ICommandHandler<ReviewApplicationCommand, void>
{
  constructor(private readonly useCase: ReviewApplicationUseCase) {}
  handle(command: ReviewApplicationCommand): Promise<void> {
    return this.useCase.execute(command.input);
  }
}

export class ReviewSubscriptionPaymentHandler
  implements ICommandHandler<ReviewSubscriptionPaymentCommand, void>
{
  constructor(private readonly useCase: ReviewSubscriptionPaymentUseCase) {}
  handle(command: ReviewSubscriptionPaymentCommand): Promise<void> {
    return this.useCase.execute(command.input);
  }
}

export class SetUserSuspendedHandler
  implements ICommandHandler<SetUserSuspendedCommand, void>
{
  constructor(private readonly useCase: SetUserSuspendedUseCase) {}
  handle(command: SetUserSuspendedCommand): Promise<void> {
    return this.useCase.execute(command.userId, command.suspended);
  }
}

export class DeleteAdminUserHandler
  implements ICommandHandler<DeleteAdminUserCommand, void>
{
  constructor(private readonly useCase: DeleteAdminUserUseCase) {}
  handle(command: DeleteAdminUserCommand): Promise<void> {
    return this.useCase.execute(command.userId);
  }
}

export class CreateAdminCategoryHandler
  implements ICommandHandler<CreateAdminCategoryCommand, void>
{
  constructor(private readonly useCase: CreateAdminCategoryUseCase) {}
  handle(command: CreateAdminCategoryCommand): Promise<void> {
    return this.useCase.execute(command.name);
  }
}

export class SetAdminCategoryActiveHandler
  implements ICommandHandler<SetAdminCategoryActiveCommand, void>
{
  constructor(private readonly useCase: SetAdminCategoryActiveUseCase) {}
  handle(command: SetAdminCategoryActiveCommand): Promise<void> {
    return this.useCase.execute(command.categoryId, command.isActive);
  }
}
