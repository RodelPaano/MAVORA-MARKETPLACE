// DTO used by the seller service to create a business row.
export type CreateBusinessCommandDto = {
  ownerId: string;
  businessName: string;
  description?: string;
  businessType?: string;
  contactNumber?: string;
  logoUrl?: string;
};