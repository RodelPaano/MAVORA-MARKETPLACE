import { InputValidator } from "@/core/validation/input.validation";
import type { ChangeEmailInput } from "@/features/auth/domain/inputs/auth_inputs";
import type { IProfileInterfaceRepository } from "@/features/auth/domain/repositories/profile/i_profile_interface_repository";

export class ChangeEmailUseCase {
  constructor(private readonly profileRepository: IProfileInterfaceRepository) {}

  async execute(input: ChangeEmailInput): Promise<void> {
    const currentPassword = InputValidator.password(input.currentPassword, 1);
    const newEmail = InputValidator.email(input.newEmail);
    await this.profileRepository.changesEmail({ currentPassword, newEmail });
  }
}
