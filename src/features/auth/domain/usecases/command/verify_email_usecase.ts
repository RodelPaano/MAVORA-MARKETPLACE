import { IAuthInterfaceRepository } from "@/features/auth/domain/repositories/i_auth_interface_repository";
import { VerifyEmailInput } from "@/features/auth/domain/inputs/auth_inputs";
import { InputValidator } from "@/core/validation/input.validation";

export class VerifyEmailUseCase {
  constructor(private readonly authRepository: IAuthInterfaceRepository) {}

  async execute(params: VerifyEmailInput): Promise<void> {
    const token = InputValidator.requiredText(params.token, "Verification token");
    const type = params.type
      ? InputValidator.oneOf(params.type, "Verification type", ["signup", "email", "email_change"] as const)
      : "signup";
    await this.authRepository.verifyEmail({ token, type });
  }
}