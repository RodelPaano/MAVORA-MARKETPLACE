import type { ICommand } from "@/core/cqrs/command/i_command";
import type { CreatedStaffInvitationEntity } from "@/features/staff/domain/entities/staff-invite.entity";
import type {
  AcceptStaffInvitationInput,
  CreateStaffInvitationInput,
  DeclineStaffInvitationInput,
  ResendStaffInvitationInput,
  RevokeStaffInvitationInput,
} from "@/features/staff/domain/inputs/staff-invitation.inputs";

export class CreateStaffInvitationCommand
  implements ICommand<CreatedStaffInvitationEntity>
{
  readonly __resultType?: CreatedStaffInvitationEntity;
  constructor(readonly input: CreateStaffInvitationInput) {}
}

export class ResendStaffInvitationCommand
  implements ICommand<CreatedStaffInvitationEntity>
{
  readonly __resultType?: CreatedStaffInvitationEntity;
  constructor(readonly input: ResendStaffInvitationInput) {}
}

export class RevokeStaffInvitationCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: RevokeStaffInvitationInput) {}
}

export class AcceptStaffInvitationCommand implements ICommand<string> {
  readonly __resultType?: string;
  constructor(readonly input: AcceptStaffInvitationInput) {}
}

export class DeclineStaffInvitationCommand implements ICommand<void> {
  readonly __resultType?: void;
  constructor(readonly input: DeclineStaffInvitationInput) {}
}
