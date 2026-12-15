export interface BusinessEntity {
  id: string;
  ownerId: string;
  businessName: string;
  description?: string;
  businessType?: string;
  contactNumber?: string;
  logoUrl?: string;
  gcashAccountName?: string;
  gcashAccountNumber?: string;
  gcashQrUrl?: string;
  status: 'pending_approval' | 'trial' | 'active' | 'past_due' | 'suspended' | 'closed' | 'rejected';
  codEnabled: boolean;
  gcashEnabled: boolean;
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}