import type {
  CreatedStaffInviteModel,
  StaffInviteModel,
  StaffInvitePreviewModel,
} from "@/features/seller/data/models/staff-invite.model";

/** Staff invite storage contract. */
export interface IStaffInviteDataSource {
  fetchInvites(businessId: string): Promise<StaffInviteModel[]>;
  createInvite(
    businessId: string,
    branchId: string | null,
    name: string,
    email: string | null,
    role: "owner" | "staff",
  ): Promise<CreatedStaffInviteModel>;
  revokeInvite(inviteId: string): Promise<void>;
  fetchPreview(code: string): Promise<StaffInvitePreviewModel>;
  acceptInvite(code: string): Promise<string>;
}
