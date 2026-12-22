export type CreateStaffInviteInput = {
  businessId: string;
  branchId: string | null;
  name: string;
  email: string | null;
  role: "owner" | "staff";
};

export type RevokeStaffInviteInput = {
  inviteId: string;
};
