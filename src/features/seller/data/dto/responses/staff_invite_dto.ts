export type StaffInviteBranchDto = {
  branch_name: string;
};

export type StaffInviteRecordDto = {
  id: string;
  business_id: string;
  branch_id: string | null;
  invited_name: string;
  email: string | null;
  role: "owner" | "staff";
  code: string;
  status: "pending" | "accepted" | "revoked";
  expires_at: string;
  created_at: string;
  branches: StaffInviteBranchDto | StaffInviteBranchDto[] | null;
};

export type CreatedStaffInviteDto = {
  id: string;
  code: string;
  expires_at: string;
};

export type StaffInvitePreviewDto = {
  business_name: string;
  branch_name: string | null;
  role: "owner" | "staff";
  invited_name: string;
  email_required: boolean;
  email_hint: string | null;
  status: "pending" | "accepted" | "revoked" | "expired";
  expires_at: string;
};
