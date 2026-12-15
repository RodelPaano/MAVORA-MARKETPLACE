export type SellerApplicationModel = {
  id: string;
  businessName: string;
  businessType: string | null;
  description: string | null;
  contactNumber: string | null;
  status: "pending" | "approved" | "rejected";
  adminNotes: string | null;
  createdAt: string;
};

export type SellerApplication = SellerApplicationModel;
