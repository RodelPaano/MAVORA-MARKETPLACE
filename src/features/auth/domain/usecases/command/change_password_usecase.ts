import { ValidationError } from "@/core/errors/app-error";
import { InputValidator } from "@/core/validation/input.validation";
import type { ChangePasswordInput } from "@/features/auth/domain/inputs/auth_inputs";
import type { IProfileInterfaceRepository } from "@/features/auth/domain/repositories/profile/i_profile_interface_repository";

export class ChangePasswordUseCase {
  constructor(private readonly profileRepository: IProfileInterfaceRepository) {}

  async execute(input: ChangePasswordInput): Promise<void> {
    const currentPassword = InputValidator.password(input.currentPassword, 1);
    const newPassword = InputValidator.password(input.newPassword);
    if (newPassword !== input.confirmPassword) {
      throw ValidationError("The new password and confirmation do not match.");
    }
    await this.profileRepository.changePassword({
      currentPassword,
      newPassword,
      confirmPassword: input.confirmPassword,
    });
  }
}
