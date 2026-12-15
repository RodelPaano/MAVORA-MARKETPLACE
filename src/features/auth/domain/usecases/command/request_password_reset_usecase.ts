import { RateLimitExceededError } from "@/core/errors/app-error";
import { AppRateLimits } from "@/core/network/rate-limiter";
import { InputValidator } from "@/core/validation/input.validation";
import { ResetPasswordInput } from "@/features/auth/domain/inputs/auth_inputs";
import { IAuthInterfaceRepository } from "@/features/auth/domain/repositories/i_auth_interface_repository";
import { IResetPasswordCommand } from "./ICommand/i_auth_interface_command";

export class RequestPasswordResetUseCase implements IResetPasswordCommand {
  constructor(private readonly authRepository: IAuthInterfaceRepository) {}

  async execute(params: ResetPasswordInput) {
    const email = InputValidator.email(params.email);
    if (!AppRateLimits.passwordReset.tryRegister(email)) {
      throw RateLimitExceededError();
    }
    return this.authRepository.resetPassword({ email });
  }
}
