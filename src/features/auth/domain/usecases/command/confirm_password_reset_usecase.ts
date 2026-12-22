import { InputValidator } from "@/core/validation/input.validation";
import { ConfirmPasswordResetInput } from "@/features/auth/domain/inputs/auth_inputs";
import type { IAuthInterfaceRepository } from "@/features/auth/domain/repositories/i_auth_interface_repository";

export class ConfirmPasswordResetUseCase {
  constructor(private readonly authRepository: IAuthInterfaceRepository) {}

  async execute(params: ConfirmPasswordResetInput): Promise<void> {
    const token = InputValidator.requiredText(params.token, "Code");
    const password = InputValidator.password(params.password);

    const email = params.email?.trim();
    let phone = params.phone?.trim();

    if (phone) {
      const digits = phone.replace(/[^0-9+]/g, "");
      if (digits.startsWith("09") && digits.length === 11) {
        phone = `+63${digits.slice(1)}`;
      } else if (digits.startsWith("9") && digits.length === 10) {
        phone = `+63${digits}`;
      } else if (!digits.startsWith("+")) {
        phone = `+${digits}`;
      }
    }

    await this.authRepository.confirmPasswordReset({
      token,
      password,
      email: email || undefined,
      phone: phone || undefined,
    });
  }
}
