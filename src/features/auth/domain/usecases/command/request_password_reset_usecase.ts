import {
  RateLimitExceededError,
  ValidationError,
} from "@/core/errors/app-error";
import { AppRateLimits } from "@/core/network/rate-limiter";
import { InputValidator } from "@/core/validation/input.validation";
import { ResetPasswordInput } from "@/features/auth/domain/inputs/auth_inputs";
import { IAuthInterfaceRepository } from "@/features/auth/domain/repositories/i_auth_interface_repository";
import { IResetPasswordCommand } from "./ICommand/i_auth_interface_command";

function toInternationalPhone(phone: string): string {
  const digits = phone.replace(/[^0-9+]/g, "");

  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("09") && digits.length === 11) {
    return `+63${digits.slice(1)}`;
  }
  if (digits.startsWith("9") && digits.length === 10) {
    return `+63${digits}`;
  }

  return digits.startsWith("+") ? digits : `+${digits}`;
}

export class RequestPasswordResetUseCase implements IResetPasswordCommand {
  constructor(private readonly authRepository: IAuthInterfaceRepository) {}

  async execute(params: ResetPasswordInput) {
    const email = params.email?.trim();
    const phone = params.phone?.trim();

    if (!email && !phone) {
      throw ValidationError("Email or phone number is required.");
    }

    if (email && phone) {
      throw ValidationError("Use either email or phone number, not both.");
    }

    if (email) {
      const validatedEmail = InputValidator.email(email);
      if (!AppRateLimits.passwordReset.tryRegister(validatedEmail)) {
        throw RateLimitExceededError();
      }
      return this.authRepository.resetPassword({ email: validatedEmail });
    }

    const validatedPhone = InputValidator.phone(phone);
    if (!validatedPhone) {
      throw ValidationError("Phone number is required.");
    }

    const internationalPhone = toInternationalPhone(validatedPhone);
    if (!AppRateLimits.passwordReset.tryRegister(internationalPhone)) {
      throw RateLimitExceededError();
    }

    return this.authRepository.resetPassword({ phone: internationalPhone });
  }
}
