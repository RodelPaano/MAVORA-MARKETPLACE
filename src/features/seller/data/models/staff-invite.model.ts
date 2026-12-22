export type StaffInviteRole = "owner" | "staff";

export type StaffInviteStatus = "pending" | "accepted" | "revoked" | "expired";

export type StaffInviteModel = {
  id: string;
  businessId: string;
  branchId: string | null;
  branchName: string | null;
  invitedName: string;
  email: string | null;
  role: StaffInviteRole;
  code: string;
  status: StaffInviteStatus;
  expiresAt: string;
  createdAt: string;
};

export type StaffInvite = StaffInviteModel;

export type CreatedStaffInviteModel = {
  id: string;
  code: string;
  expiresAt: string;
};

export type CreatedStaffInvite = CreatedStaffInviteModel;

export type StaffInvitePreviewModel = {
  businessName: string;
  branchName: string | null;
  role: StaffInviteRole;
  invitedName: string;
  emailRequired: boolean;
  emailHint: string | null;
  status: StaffInviteStatus;
  expiresAt: string;
};

export type StaffInvitePreview = StaffInvitePreviewModel;
