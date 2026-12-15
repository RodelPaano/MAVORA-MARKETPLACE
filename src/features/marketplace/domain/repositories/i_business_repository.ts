import type { BusinessEntity, StorefrontEntity } from '../entities/business_entity';

export interface IBusinessRepository {
  getActiveBusinesses(): Promise<BusinessEntity[]>;
  getStorefront(businessId: string): Promise<StorefrontEntity | null>;
}
