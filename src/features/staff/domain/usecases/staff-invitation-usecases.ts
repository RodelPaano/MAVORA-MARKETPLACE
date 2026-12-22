import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type {
  CreatedStaffInvitationEntity,
  StaffInvitationEntity,
  StaffInvitationPreviewEntity,
  StaffRoleEntity,
} from "../entities/staff-invite.entity";
import type {
  AcceptStaffInvitationInput,
  CreateStaffInvitationInput,
  DeclineStaffInvitationInput,
  ResendStaffInvitationInput,
  RevokeStaffInvitationInput,
} from "../inputs/staff-invitation.inputs";
import type { IStaffInvitationRepository } from "../repositories/i-staff-invitation.repository";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+() -]{7,20}$/;
const INVITE_TOKEN_PATTERN = /^[A-Za-z0-9]{4,128}$/;

function normalizeToken(token: string): string {
  const normalized = token.trim();
  if (!INVITE_TOKEN_PATTERN.test(normalized)) {
    throw ValidationError("This invite link is invalid.");
  }
  return normalized;
}

export class CreateStaffInvitationUseCase {
  constructor(private readonly repository: IStaffInvitationRepository) {}

  execute(
    input: CreateStaffInvitationInput,
  ): Promise<CreatedStaffInvitationEntity> {
    if (!isUuid(input.businessId)) {
      throw ValidationError("Invalid business.");
    }
    if (!isUuid(input.roleId)) {
      throw ValidationError("Choose a valid staff role.");
    }

    const inviteeName = input.inviteeName.trim();
    if (!inviteeName || inviteeName.length > 120) {
      throw ValidationError("Enter the staff full name (up to 120 characters).");
    }

    const email = input.email.trim().toLowerCase();
    if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
      throw ValidationError("Enter a valid email address for the staff account.");
    }

    const phone = input.phone?.trim() || null;
    if (phone && !PHONE_PATTERN.test(phone)) {
      throw ValidationError("Enter a valid phone number.");
    }

    const message = input.message?.trim() || null;
    if (message && message.length > 500) {
      throw ValidationError("Keep the invitation message under 500 characters.");
    }

    const branchIds = Array.from(
      new Set(input.branchIds.map((branchId) => branchId.trim()).filter(Boolean)),
    );
    if (!branchIds.length) {
      throw ValidationError("Choose at least one branch.");
    }
    if (branchIds.length > 50 || branchIds.some((branchId) => !isUuid(branchId))) {
      throw ValidationError("Choose valid branches.");
    }

    return this.repository.createInvitation({
      businessId: input.businessId,
      inviteeName,
      email,
      phone,
      roleId: input.roleId,
      branchIds,
      message,
    });
  }
}

export class ResendStaffInvitationUseCase {
  constructor(private readonly repository: IStaffInvitationRepository) {}

  execute(input: ResendStaffInvitationInput): Promise<CreatedStaffInvitationEntity> {
    if (!isUuid(input.inviteId)) {
      throw ValidationError("Choose a valid invitation.");
    }
    return this.repository.resendInvitation(input.inviteId);
  }
}

export class RevokeStaffInvitationUseCase {
  constructor(private readonly repository: IStaffInvitationRepository) {}

  async execute(input: RevokeStaffInvitationInput): Promise<void> {
    if (!isUuid(input.inviteId)) {
      throw ValidationError("Choose a valid invitation.");
    }
    await this.repository.revokeInvitation(input.inviteId);
  }
}

export class FetchStaffInvitationsUseCase {
  constructor(private readonly repository: IStaffInvitationRepository) {}

  execute(businessId: string): Promise<StaffInvitationEntity[]> {
    if (!isUuid(businessId)) throw ValidationError("Invalid business.");
    return this.repository.fetchInvitations(businessId);
  }
}

export class FetchStaffRolesUseCase {
  constructor(private readonly repository: IStaffInvitationRepository) {}

  execute(businessId: string): Promise<StaffRoleEntity[]> {
    if (!isUuid(businessId)) throw ValidationError("Invalid business.");
    return this.repository.fetchRoles(businessId);
  }
}

export class FetchStaffInvitationPreviewUseCase {
  constructor(private readonly repository: IStaffInvitationRepository) {}

  execute(token: string): Promise<StaffInvitationPreviewEntity> {
    return this.repository.fetchInvitationPreview(normalizeToken(token));
  }
}

export class AcceptStaffInvitationUseCase {
  constructor(private readonly repository: IStaffInvitationRepository) {}

  execute(input: AcceptStaffInvitationInput): Promise<string> {
    return this.repository.acceptInvitation(normalizeToken(input.token));
  }
}

export class DeclineStaffInvitationUseCase {
  constructor(private readonly repository: IStaffInvitationRepository) {}

  async execute(input: DeclineStaffInvitationInput): Promise<void> {
    await this.repository.declineInvitation(normalizeToken(input.token));
  }
}
