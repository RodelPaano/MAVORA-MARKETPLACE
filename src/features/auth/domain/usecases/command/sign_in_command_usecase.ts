import {
  AppError,
  RateLimitExceededError,
  mapError,
} from "@/core/errors/app-error";
import { AppRateLimits } from "@/core/network/rate-limiter";
import { InputValidator } from "@/core/validation/input.validation";
import { SignInInput } from "@/features/auth/domain/inputs/auth_inputs";
import { AuthSessionEntity } from "@/features/auth/domain/entities/auth_session_entity";
import { IAuthInterfaceRepository } from "@/features/auth/domain/repositories/i_auth_interface_repository";

export class SignInUseCase {
  constructor(private readonly authRepository: IAuthInterfaceRepository) {}

  async execute(params: SignInInput): Promise<AuthSessionEntity> {
    const email = InputValidator.email(params.email);
    const password = InputValidator.password(params.password, 6);

    if (!AppRateLimits.signIn.isAllowed(email)) {
      throw RateLimitExceededError();
    }

    try {
      return await this.authRepository.signIn({
        email,
        password,
      });
    } catch (err: unknown) {
      AppRateLimits.signIn.register(email);
      if (err instanceof AppError) throw err;
      throw mapError(err);
    }
  }
}
