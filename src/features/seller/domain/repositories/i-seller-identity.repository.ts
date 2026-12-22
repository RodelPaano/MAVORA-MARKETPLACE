import type { BusinessMemberEntity } from "../entities/business-member.entity";
import type {
  CreatedStaffInviteEntity,
  StaffInviteEntity,
  StaffInvitePreviewEntity,
} from "../entities/staff-invite.entity";
import type { SellerApplicationEntity } from "../entities/seller-application.entity";
import type {
  AddBusinessMemberInput,
  RemoveBusinessMemberInput,
} from "../inputs/business-member.inputs";
import type {
  CreateStaffInviteInput,
  RevokeStaffInviteInput,
} from "../inputs/staff-invite.inputs";
import type { SubmitSellerApplicationInput } from "../inputs/seller-application.inputs";

export interface IBusinessMemberRepository {
  fetchMembers(businessId: string): Promise<BusinessMemberEntity[]>;
  addByEmail(input: AddBusinessMemberInput): Promise<void>;
  removeMember(input: RemoveBusinessMemberInput): Promise<void>;
}

export interface IStaffInviteRepository {
  fetchInvites(businessId: string): Promise<StaffInviteEntity[]>;
  createInvite(input: CreateStaffInviteInput): Promise<CreatedStaffInviteEntity>;
  revokeInvite(input: RevokeStaffInviteInput): Promise<void>;
  fetchPreview(code: string): Promise<StaffInvitePreviewEntity>;
  acceptInvite(code: string): Promise<string>;
}

export interface ISellerApplicationRepository {
  fetchMine(): Promise<SellerApplicationEntity[]>;
  submit(input: SubmitSellerApplicationInput): Promise<void>;
}

export interface ISellerAccessRepository {
  hasWorkspaceAccess(profileId: string): Promise<boolean>;
}
