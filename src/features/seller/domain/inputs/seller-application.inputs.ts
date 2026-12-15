export type SellerApplicationInput = {
  businessName: string;
  businessType: string | null;
  description: string | null;
  contactNumber: string | null;
};

export type SubmitSellerApplicationInput = {
  profileId: string;
  application: SellerApplicationInput;
};
