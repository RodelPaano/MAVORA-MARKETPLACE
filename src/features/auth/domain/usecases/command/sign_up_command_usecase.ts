import {
  RateLimitExceededError,
} from "@/core/errors/app-error";
import { AppRateLimits } from "@/core/network/rate-limiter";
import { InputValidator } from "@/core/validation/input.validation";
import { IAuthInterfaceRepository } from "@/features/auth/domain/repositories/i_auth_interface_repository";
import { SignUpInput } from "@/features/auth/domain/inputs/auth_inputs";

export class SignUpUseCase {
  constructor(private readonly authRepository: IAuthInterfaceRepository) {}

  async execute(params: SignUpInput) {
    const email = InputValidator.email(params.email);
    const password = InputValidator.password(params.password);
    const fullName = InputValidator.textMaxLength(
      InputValidator.textMinLength(params.fullName, "Full name", 5),
      "Full name",
      30,
    );
    const phoneNumber = InputValidator.phone(params.phoneNumber);

    if (!AppRateLimits.sensitiveActions.tryRegister(email)) {
      throw RateLimitExceededError();
    }

    return this.authRepository.signUp({
      email,
      password,
      fullName,
      phoneNumber: phoneNumber ?? undefined,
    });
  }
}
