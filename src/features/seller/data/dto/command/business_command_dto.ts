// =======================//
// Business Commands      //
// =======================//

export type CreateBusinessCommandDto = {
  ownerId: string;
  businessName: string;
  description?: string;
  businessType?: string;
  contactNumber?: string;
  logoUrl?: string;
};

export type UpdateBusinessCommandDto = {
  businessId: string;
  businessName?: string;
  description?: string;
  businessType?: string;
  contactNumber?: string;
  logoUrl?: string;
  gcashAccountName?: string;
  gcashAccountNumber?: string;
  gcashQrUrl?: string;
  codEnabled?: boolean;
  gcashEnabled?: boolean;
  pickupEnabled?: boolean;
  deliveryEnabled?: boolean;
  status?: 'pending_approval' | 'trial' | 'active' | 'past_due' | 'suspended' | 'closed' | 'rejected';
};