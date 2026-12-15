import { UnauthenticatedError } from "@/core/errors/app-error";
import type { SignOutScope } from "@/features/auth/domain/inputs/auth_inputs";
import { IAuthInterfaceRepository } from "@/features/auth/domain/repositories/i_auth_interface_repository";

export class SignOutUseCase {
  constructor(private readonly authRepository: IAuthInterfaceRepository) {}

  async execute(scope: SignOutScope = "local") {
    const identity = await this.authRepository.getCurrentUserIdentity();
    if (!identity) {
      throw UnauthenticatedError();
    }

    await this.authRepository.signOut(scope);
  }
}
