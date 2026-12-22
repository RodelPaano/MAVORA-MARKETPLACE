import {
  AppError,
  RateLimitExceededError,
  ValidationError,
  mapError,
} from "@/core/errors/app-error";
import { AppRateLimits } from "@/core/network/rate-limiter";
import { AuthSessionEntity } from "@/features/auth/domain/entities/auth_session_entity";
import { IAuthInterfaceRepository } from "@/features/auth/domain/repositories/i_auth_interface_repository";

export class SignInWithGoogleUseCase {
  constructor(private readonly authRepository: IAuthInterfaceRepository) {}

  async getAuthorizationUrl(redirectUrl: string): Promise<string> {
    const safeRedirectUrl = this.validateRedirectUrl(redirectUrl);

    if (!AppRateLimits.sensitiveActions.tryRegister("oauth:google")) {
      throw RateLimitExceededError();
    }

    try {
      const result = await this.authRepository.startGoogleSignIn(safeRedirectUrl);
      return result.url;
    } catch (err: unknown) {
      if (err instanceof AppError) throw err;
      throw mapError(err);
    }
  }

  async completeSignIn(redirectUrl: string): Promise<AuthSessionEntity> {
    const safeRedirectUrl = this.validateRedirectUrl(redirectUrl);

    try {
      return await this.authRepository.completeGoogleSignIn(safeRedirectUrl);
    } catch (err: unknown) {
      if (err instanceof AppError) throw err;
      throw mapError(err);
    }
  }

  private validateRedirectUrl(redirectUrl: string): string {
    if (typeof redirectUrl !== "string" || !redirectUrl.trim()) {
      throw ValidationError("A valid redirect URL is required.");
    }

    const trimmed = redirectUrl.trim();

    if (
      !trimmed.startsWith("expoversion://") &&
      !trimmed.startsWith("exp://") &&
      !trimmed.startsWith("http://localhost") &&
      !trimmed.startsWith("https://localhost")
    ) {
      throw ValidationError("The redirect URL is not allowed.");
    }

    return trimmed;
  }
}
