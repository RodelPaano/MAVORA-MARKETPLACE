import type { IBusinessMemberDataSource } from "@/features/seller/data/datasources/i-business-member-data-source";
import type { IStaffInviteDataSource } from "@/features/seller/data/datasources/i-staff-invite-data-source";
import type { ISellerApplicationDataSource } from "@/features/seller/data/datasources/i-seller-application-data-source";
import type { IAuthSellerAccessDataSource } from "@/features/seller/data/datasources/i-auth-seller-access-data-source";
import {
  mapBusinessMemberModelToEntity,
  mapCreatedStaffInviteModelToEntity,
  mapSellerApplicationModelToEntity,
  mapStaffInviteModelToEntity,
  mapStaffInvitePreviewModelToEntity,
} from "@/features/seller/data/mapper/seller-identity.mapper";
import type { BusinessMemberEntity } from "@/features/seller/domain/entities/business-member.entity";
import type {
  CreatedStaffInviteEntity,
  StaffInviteEntity,
  StaffInvitePreviewEntity,
} from "@/features/seller/domain/entities/staff-invite.entity";
import type { SellerApplicationEntity } from "@/features/seller/domain/entities/seller-application.entity";
import type {
  AddBusinessMemberInput,
  RemoveBusinessMemberInput,
} from "@/features/seller/domain/inputs/business-member.inputs";
import type {
  CreateStaffInviteInput,
  RevokeStaffInviteInput,
} from "@/features/seller/domain/inputs/staff-invite.inputs";
import type { SubmitSellerApplicationInput } from "@/features/seller/domain/inputs/seller-application.inputs";
import type {
  IBusinessMemberRepository,
  IStaffInviteRepository,
  ISellerAccessRepository,
  ISellerApplicationRepository,
} from "@/features/seller/domain/repositories/i-seller-identity.repository";

export class BusinessMemberRepositoryImpl implements IBusinessMemberRepository {
  constructor(private readonly dataSource: IBusinessMemberDataSource) {}

  async fetchMembers(businessId: string): Promise<BusinessMemberEntity[]> {
    return (await this.dataSource.fetchMembers(businessId)).map(
      mapBusinessMemberModelToEntity,
    );
  }

  addByEmail(input: AddBusinessMemberInput): Promise<void> {
    return this.dataSource.addByEmail(input.businessId, input.email, input.role);
  }

  removeMember(input: RemoveBusinessMemberInput): Promise<void> {
    return this.dataSource.removeMember(input.businessId, input.profileId);
  }
}

export class StaffInviteRepositoryImpl implements IStaffInviteRepository {
  constructor(private readonly dataSource: IStaffInviteDataSource) {}

  async fetchInvites(businessId: string): Promise<StaffInviteEntity[]> {
    return (await this.dataSource.fetchInvites(businessId)).map(
      mapStaffInviteModelToEntity,
    );
  }

  async createInvite(
    input: CreateStaffInviteInput,
  ): Promise<CreatedStaffInviteEntity> {
    const model = await this.dataSource.createInvite(
      input.businessId,
      input.branchId,
      input.name,
      input.email,
      input.role,
    );
    return mapCreatedStaffInviteModelToEntity(model);
  }

  revokeInvite(input: RevokeStaffInviteInput): Promise<void> {
    return this.dataSource.revokeInvite(input.inviteId);
  }

  async fetchPreview(code: string): Promise<StaffInvitePreviewEntity> {
    return mapStaffInvitePreviewModelToEntity(
      await this.dataSource.fetchPreview(code),
    );
  }

  acceptInvite(code: string): Promise<string> {
    return this.dataSource.acceptInvite(code);
  }
}

export class SellerApplicationRepositoryImpl
  implements ISellerApplicationRepository
{
  constructor(private readonly dataSource: ISellerApplicationDataSource) {}

  async fetchMine(): Promise<SellerApplicationEntity[]> {
    return (await this.dataSource.fetchMine()).map(
      mapSellerApplicationModelToEntity,
    );
  }

  submit(input: SubmitSellerApplicationInput): Promise<void> {
    return this.dataSource.submit(input.profileId, input.application);
  }
}

export class SellerAccessRepositoryImpl implements ISellerAccessRepository {
  constructor(private readonly dataSource: IAuthSellerAccessDataSource) {}

  hasWorkspaceAccess(profileId: string): Promise<boolean> {
    return this.dataSource.hasWorkspaceAccess(profileId);
  }
}
