import type { BusinessMember } from "../models/business-member.model";
import type {
  CreatedStaffInvite,
  CreatedStaffInviteModel,
  StaffInvite,
  StaffInviteModel,
  StaffInvitePreview,
  StaffInvitePreviewModel,
} from "../models/staff-invite.model";
import type { SellerApplication } from "../models/seller-application.model";
import type { BusinessMemberEntity } from "../../domain/entities/business-member.entity";
import type {
  CreatedStaffInviteEntity,
  StaffInviteEntity,
  StaffInvitePreviewEntity,
} from "../../domain/entities/staff-invite.entity";
import type { SellerApplicationEntity } from "../../domain/entities/seller-application.entity";

export const mapBusinessMemberModelToEntity = (
  model: BusinessMember,
): BusinessMemberEntity => ({
  ...model,
  branches: model.branches.map((branch) => ({ ...branch })),
});

export const mapBusinessMemberEntityToModel = (
  entity: BusinessMemberEntity,
): BusinessMember => ({
  ...entity,
  branches: entity.branches.map((branch) => ({ ...branch })),
});

export const mapStaffInviteModelToEntity = (
  model: StaffInviteModel,
): StaffInviteEntity => ({ ...model });

export const mapStaffInviteEntityToModel = (
  entity: StaffInviteEntity,
): StaffInvite => ({ ...entity });

export const mapCreatedStaffInviteModelToEntity = (
  model: CreatedStaffInviteModel,
): CreatedStaffInviteEntity => ({ ...model });

export const mapCreatedStaffInviteEntityToModel = (
  entity: CreatedStaffInviteEntity,
): CreatedStaffInvite => ({ ...entity });

export const mapStaffInvitePreviewModelToEntity = (
  model: StaffInvitePreviewModel,
): StaffInvitePreviewEntity => ({ ...model });

export const mapStaffInvitePreviewEntityToModel = (
  entity: StaffInvitePreviewEntity,
): StaffInvitePreview => ({ ...entity });

export const mapSellerApplicationModelToEntity = (
  model: SellerApplication,
): SellerApplicationEntity => ({ ...model });
