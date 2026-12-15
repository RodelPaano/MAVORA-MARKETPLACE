import type { BusinessEntity } from '../../entities/business_entity';
import type { IBusinessRepository } from '../../repositories/i_business_repository';

export class GetActiveBusinessesUseCase {
  constructor(private readonly businessRepository: IBusinessRepository) {}

  execute(): Promise<BusinessEntity[]> {
    return this.businessRepository.getActiveBusinesses();
  }
}
