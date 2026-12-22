import type { StaffInviteStatus } from "../enums/staff.enums";

export type StaffInvitationBranchEntity = {
  branchId: string;
  branchName: string;
  roleId: string | null;
  roleName: string | null;
};

export type StaffInvitationEntity = {
  id: string;
  businessId: string;
  invitedName: string;
  email: string | null;
  phone: string | null;
  message: string | null;
  roleId: string | null;
  roleName: string | null;
  roleKey: string | null;
  status: StaffInviteStatus;
  expiresAt: string;
  createdAt: string;
  acceptedAt: string | null;
  declinedAt: string | null;
  revokedAt: string | null;
  resendCount: number;
  lastSentAt: string | null;
  branches: StaffInvitationBranchEntity[];
};

export type CreatedStaffInvitationEntity = {
  id: string;
  token: string;
  expiresAt: string;
};

export type StaffInvitationPreviewBranchEntity = {
  branchId: string;
  branchName: string;
};

export type StaffInvitationPreviewEntity = {
  businessName: string;
  invitedName: string;
  roleName: string;
  emailRequired: boolean;
  emailHint: string | null;
  message: string | null;
  status: StaffInviteStatus;
  expiresAt: string;
  branches: StaffInvitationPreviewBranchEntity[];
};

export type StaffRoleEntity = {
  id: string;
  systemKey: string | null;
  name: string;
  description: string | null;
  isSystemRole: boolean;
  permissions: string[];
};
