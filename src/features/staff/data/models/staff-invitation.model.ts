import type { StaffInviteStatus } from "@/features/staff/domain/enums/staff.enums";

export type StaffInvitationBranchModel = {
  branch_id: string;
  branch_name: string;
  role_id: string | null;
  role_name: string | null;
};

export type StaffInvitationModel = {
  id: string;
  business_id: string;
  invited_name: string;
  email: string | null;
  phone: string | null;
  message: string | null;
  role_id: string | null;
  role_name: string | null;
  role_key: string | null;
  status: StaffInviteStatus;
  expires_at: string;
  created_at: string;
  accepted_at: string | null;
  declined_at: string | null;
  revoked_at: string | null;
  resend_count: number;
  last_sent_at: string | null;
  branches: StaffInvitationBranchModel[] | null;
};

export type CreatedStaffInvitationModel = {
  id: string;
  token: string;
  expires_at: string;
};

export type StaffInvitationPreviewBranchModel = {
  branch_id: string;
  branch_name: string;
};

export type StaffInvitationPreviewModel = {
  business_name: string;
  invited_name: string;
  role_name: string;
  email_required: boolean;
  email_hint: string | null;
  message: string | null;
  status: StaffInviteStatus;
  expires_at: string;
  branches: StaffInvitationPreviewBranchModel[] | null;
};

export type StaffRoleModel = {
  id: string;
  system_key: string | null;
  name: string;
  description: string | null;
  is_system_role: boolean;
  permissions: string[] | null;
};
