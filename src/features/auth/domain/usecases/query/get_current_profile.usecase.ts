import type { IAuthInterfaceRepository } from '@/features/auth/domain/repositories/i_auth_interface_repository';
import { UnauthenticatedError } from '@/core/errors/app-error';

export class GetCurrentProfileUseCase {
  constructor(private readonly authRepository: IAuthInterfaceRepository) {}

  async execute() {
    const identity = await this.authRepository.getCurrentUserIdentity();
    if (!identity) throw UnauthenticatedError();
    return this.authRepository.getAuthProfileById(identity.id);
  }
}
