export type AddBusinessMemberInput = {
  businessId: string;
  email: string;
  role: "owner" | "staff";
};

export type RemoveBusinessMemberInput = {
  businessId: string;
  profileId: string;
};
