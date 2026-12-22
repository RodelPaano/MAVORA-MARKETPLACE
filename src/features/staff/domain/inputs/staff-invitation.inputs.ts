export type CreateStaffInvitationInput = {
  businessId: string;
  inviteeName: string;
  email: string;
  phone?: string | null;
  roleId: string;
  branchIds: string[];
  message?: string | null;
};

export type ResendStaffInvitationInput = {
  inviteId: string;
};

export type RevokeStaffInvitationInput = {
  inviteId: string;
};

export type AcceptStaffInvitationInput = {
  token: string;
};

export type DeclineStaffInvitationInput = {
  token: string;
};
