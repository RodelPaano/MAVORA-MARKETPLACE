import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type { BusinessMemberEntity } from "../entities/business-member.entity";
import type { SellerApplicationEntity } from "../entities/seller-application.entity";
import type {
  AddBusinessMemberInput,
  RemoveBusinessMemberInput,
} from "../inputs/business-member.inputs";
import type { SellerApplicationInput } from "../inputs/seller-application.inputs";
import type {
  IBusinessMemberRepository,
  ISellerAccessRepository,
  ISellerApplicationRepository,
} from "../repositories/i-seller-identity.repository";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class FetchBusinessMembersUseCase {
  constructor(private readonly repository: IBusinessMemberRepository) {}
  execute(businessId: string): Promise<BusinessMemberEntity[]> {
    if (!isUuid(businessId)) throw ValidationError("Invalid business.");
    return this.repository.fetchMembers(businessId);
  }
}

export class AddBusinessMemberUseCase {
  constructor(private readonly repository: IBusinessMemberRepository) {}
  async execute(input: AddBusinessMemberInput): Promise<void> {
    if (!isUuid(input.businessId)) throw ValidationError("Invalid business.");
    const email = input.email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(email)) throw ValidationError("Enter a valid email.");
    await this.repository.addByEmail({ ...input, email });
  }
}

export class RemoveBusinessMemberUseCase {
  constructor(private readonly repository: IBusinessMemberRepository) {}
  async execute(input: RemoveBusinessMemberInput): Promise<void> {
    if (!isUuid(input.businessId)) throw ValidationError("Invalid business.");
    if (!isUuid(input.profileId)) throw ValidationError("Invalid member.");
    await this.repository.removeMember(input);
  }
}

export class FetchMySellerApplicationsUseCase {
  constructor(private readonly repository: ISellerApplicationRepository) {}
  execute(): Promise<SellerApplicationEntity[]> {
    return this.repository.fetchMine();
  }
}

export class SubmitSellerApplicationUseCase {
  constructor(private readonly repository: ISellerApplicationRepository) {}
  async execute(profileId: string, input: SellerApplicationInput): Promise<void> {
    if (!isUuid(profileId)) throw ValidationError("Invalid account.");
    const businessName = input.businessName.trim();
    if (businessName.length < 2) throw ValidationError("Enter your business name.");
    if (businessName.length > 120) {
      throw ValidationError("Keep the business name under 120 characters.");
    }
    const businessType = input.businessType?.trim();
    if (!businessType) throw ValidationError("Enter your business type.");
    await this.repository.submit({
      profileId,
      application: {
        businessName,
        businessType,
        description: input.description?.trim() || null,
        contactNumber: input.contactNumber?.trim() || null,
      },
    });
  }
}

export class HasSellerWorkspaceAccessUseCase {
  constructor(private readonly repository: ISellerAccessRepository) {}
  execute(profileId: string): Promise<boolean> {
    if (!isUuid(profileId)) throw ValidationError("Invalid account.");
    return this.repository.hasWorkspaceAccess(profileId);
  }
}
