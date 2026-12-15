import type {
  BusinessModel,
  StorefrontModel,
} from '../models/business_model';

export interface BusinessDataSource {
  getActiveBusinesses(): Promise<BusinessModel[]>;
  getStorefront(businessId: string): Promise<StorefrontModel | null>;
}
