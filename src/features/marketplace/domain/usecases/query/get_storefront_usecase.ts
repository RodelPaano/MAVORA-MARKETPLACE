import type { StorefrontEntity } from '../../entities/business_entity';
import type { IBusinessRepository } from '../../repositories/i_business_repository';

export class GetStorefrontUseCase {
  constructor(private readonly businessRepository: IBusinessRepository) {}

  execute(businessId: string): Promise<StorefrontEntity | null> {
    return this.businessRepository.getStorefront(businessId);
  }
}
