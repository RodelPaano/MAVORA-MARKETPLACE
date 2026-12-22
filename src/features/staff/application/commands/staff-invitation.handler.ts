import type { ICommandHandler } from "@/core/cqrs/command/i_command_handler";
import type { CreatedStaffInvitationEntity } from "@/features/staff/domain/entities/staff-invite.entity";
import type {
  AcceptStaffInvitationUseCase,
  CreateStaffInvitationUseCase,
  DeclineStaffInvitationUseCase,
  ResendStaffInvitationUseCase,
  RevokeStaffInvitationUseCase,
} from "@/features/staff/domain/usecases/staff-invitation-usecases";
import type {
  AcceptStaffInvitationCommand,
  CreateStaffInvitationCommand,
  DeclineStaffInvitationCommand,
  ResendStaffInvitationCommand,
  RevokeStaffInvitationCommand,
} from "./staff-invitation.command";

export class CreateStaffInvitationHandler
  implements
    ICommandHandler<CreateStaffInvitationCommand, CreatedStaffInvitationEntity>
{
  constructor(private readonly useCase: CreateStaffInvitationUseCase) {}

  handle(command: CreateStaffInvitationCommand) {
    return this.useCase.execute(command.input);
  }
}

export class ResendStaffInvitationHandler
  implements
    ICommandHandler<ResendStaffInvitationCommand, CreatedStaffInvitationEntity>
{
  constructor(private readonly useCase: ResendStaffInvitationUseCase) {}

  handle(command: ResendStaffInvitationCommand) {
    return this.useCase.execute(command.input);
  }
}

export class RevokeStaffInvitationHandler
  implements ICommandHandler<RevokeStaffInvitationCommand, void>
{
  constructor(private readonly useCase: RevokeStaffInvitationUseCase) {}

  handle(command: RevokeStaffInvitationCommand) {
    return this.useCase.execute(command.input);
  }
}

export class AcceptStaffInvitationHandler
  implements ICommandHandler<AcceptStaffInvitationCommand, string>
{
  constructor(private readonly useCase: AcceptStaffInvitationUseCase) {}

  handle(command: AcceptStaffInvitationCommand) {
    return this.useCase.execute(command.input);
  }
}

export class DeclineStaffInvitationHandler
  implements ICommandHandler<DeclineStaffInvitationCommand, void>
{
  constructor(private readonly useCase: DeclineStaffInvitationUseCase) {}

  handle(command: DeclineStaffInvitationCommand) {
    return this.useCase.execute(command.input);
  }
}
