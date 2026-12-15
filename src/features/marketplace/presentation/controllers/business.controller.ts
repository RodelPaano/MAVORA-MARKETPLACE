import { marketplaceUseCases } from '@/core/di/marketplace_usecases';
import { mapError } from '@/core/errors/app-error';
import type {
  BusinessEntity,
  StorefrontEntity,
} from '../../domain/entities/business_entity';

export type BusinessControllerResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export class BusinessController {
  static async getActiveBusinesses(): Promise<
    BusinessControllerResult<BusinessEntity[]>
  > {
    try {
      return {
        success: true,
        data: await marketplaceUseCases.getActiveBusinesses.execute(),
      };
    } catch (error) {
      return { success: false, error: mapError(error).message };
    }
  }

  static async getStorefront(
    businessId: string,
  ): Promise<BusinessControllerResult<StorefrontEntity | null>> {
    try {
      return {
        success: true,
        data: await marketplaceUseCases.getStorefront.execute(businessId),
      };
    } catch (error) {
      return { success: false, error: mapError(error).message };
    }
  }
}
