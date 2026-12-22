export type CreateStaffInvitationRequestDto = {
  p_business_id: string;
  p_invitee_name: string;
  p_email: string;
  p_phone: string | null;
  p_role_id: string;
  p_branch_ids: string[];
  p_message: string | null;
};

export type ResendStaffInvitationRequestDto = {
  p_invite_id: string;
};

export type RevokeStaffInvitationRequestDto = {
  p_invite_id: string;
};

export type StaffInvitationTokenRequestDto = {
  p_token: string;
};

export type GetStaffInvitationsRequestDto = {
  p_business_id: string;
};

export type GetStaffRolesRequestDto = {
  p_business_id: string;
};
