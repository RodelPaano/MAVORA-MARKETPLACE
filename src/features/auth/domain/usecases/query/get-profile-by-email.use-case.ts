import type { ProfileEntity } from '@/features/auth/domain/entities/profile_entity';
import type { IAuthInterfaceRepository } from '@/features/auth/domain/repositories/i_auth_interface_repository';
import { InputValidator } from '@/core/validation/input.validation';
import { UnauthenticatedError } from '@/core/errors/app-error';

/**
 * Domain Query UseCase — retrieves profile by email.
 *
 * The repository returns ProfileEntity (domain), not Model or DTO.
 */
export class GetProfileByEmailUseCase {
  constructor(private readonly repository: IAuthInterfaceRepository) {}

  async execute(email: string): Promise<ProfileEntity | null> {
    const identity = await this.repository.getCurrentUserIdentity();
    if (!identity?.email) throw UnauthenticatedError();
    const requestedEmail = InputValidator.email(email).toLowerCase();
    if (identity.email.trim().toLowerCase() !== requestedEmail) {
      return null;
    }
    return this.repository.getAuthProfileById(identity.id);
  }
}

export class GetProfileByIdUseCase {
  constructor(private readonly repository: IAuthInterfaceRepository) {}

  async execute(id: string): Promise<ProfileEntity | null> {
    return this.repository.getAuthProfileById(id);
  }
}
