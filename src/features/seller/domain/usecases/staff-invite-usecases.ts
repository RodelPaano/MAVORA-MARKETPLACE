import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type {
  CreatedStaffInviteEntity,
  StaffInviteEntity,
  StaffInvitePreviewEntity,
} from "../entities/staff-invite.entity";
import type {
  CreateStaffInviteInput,
  RevokeStaffInviteInput,
} from "../inputs/staff-invite.inputs";
import type { IStaffInviteRepository } from "../repositories/i-seller-identity.repository";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INVITE_CODE_PATTERN = /^[A-Z0-9]{4,32}$/;

function normalizeCode(code: string): string {
  const normalized = code.trim().toUpperCase();
  if (!INVITE_CODE_PATTERN.test(normalized)) {
    throw ValidationError("Enter a valid invite code.");
  }
  return normalized;
}

export class FetchStaffInvitesUseCase {
  constructor(private readonly repository: IStaffInviteRepository) {}
  execute(businessId: string): Promise<StaffInviteEntity[]> {
    if (!isUuid(businessId)) throw ValidationError("Invalid business.");
    return this.repository.fetchInvites(businessId);
  }
}

export class CreateStaffInviteUseCase {
  constructor(private readonly repository: IStaffInviteRepository) {}
  async execute(
    input: CreateStaffInviteInput,
  ): Promise<CreatedStaffInviteEntity> {
    if (!isUuid(input.businessId)) throw ValidationError("Invalid business.");

    const name = input.name.trim();
    if (!name) throw ValidationError("Enter the staff name.");
    if (name.length > 120) {
      throw ValidationError("Keep the staff name under 120 characters.");
    }

    const email = input.email?.trim().toLowerCase() || null;
    if (email && !EMAIL_PATTERN.test(email)) {
      throw ValidationError("Enter a valid email.");
    }

    if (input.role !== "staff" && input.role !== "owner") {
      throw ValidationError("Choose a valid role.");
    }

    let branchId = input.branchId;
    if (branchId !== null && !isUuid(branchId)) {
      throw ValidationError("Choose a valid branch.");
    }
    if (input.role === "owner") branchId = null;

    return this.repository.createInvite({
      ...input,
      name,
      email,
      branchId,
    });
  }
}

export class RevokeStaffInviteUseCase {
  constructor(private readonly repository: IStaffInviteRepository) {}
  async execute(input: RevokeStaffInviteInput): Promise<void> {
    if (!isUuid(input.inviteId)) throw ValidationError("Invalid invite.");
    await this.repository.revokeInvite(input);
  }
}

export class FetchStaffInvitePreviewUseCase {
  constructor(private readonly repository: IStaffInviteRepository) {}
  execute(code: string): Promise<StaffInvitePreviewEntity> {
    return this.repository.fetchPreview(normalizeCode(code));
  }
}

export class AcceptStaffInviteUseCase {
  constructor(private readonly repository: IStaffInviteRepository) {}
  execute(code: string): Promise<string> {
    return this.repository.acceptInvite(normalizeCode(code));
  }
}
