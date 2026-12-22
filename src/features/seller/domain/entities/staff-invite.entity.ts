export type StaffInviteRole = "owner" | "staff";

export type StaffInviteStatus = "pending" | "accepted" | "revoked" | "expired";

export type StaffInviteEntity = {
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

export type CreatedStaffInviteEntity = {
  id: string;
  code: string;
  expiresAt: string;
};

export type StaffInvitePreviewEntity = {
  businessName: string;
  branchName: string | null;
  role: StaffInviteRole;
  invitedName: string;
  emailRequired: boolean;
  emailHint: string | null;
  status: StaffInviteStatus;
  expiresAt: string;
};
