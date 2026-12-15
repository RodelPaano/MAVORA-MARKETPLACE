import {
  AppError,
  RateLimitExceededError,
  UnauthenticatedError,
  ValidationError,
  mapError,
} from "@/core/errors/app-error";
import { AppRateLimits } from "@/core/network/rate-limiter";
import { InputValidator } from "@/core/validation/input.validation";
import { UpdateProfileInput } from "@/features/auth/domain/inputs/auth_inputs";
import { IAuthInterfaceRepository } from "@/features/auth/domain/repositories/i_auth_interface_repository";

export class UpdateProfileUseCase {
  constructor(private readonly authRepository: IAuthInterfaceRepository) {}

  async execute(params: UpdateProfileInput): Promise<void> {
    try {
      const identity = await this.authRepository.getCurrentUserIdentity();
      if (!identity) {
        throw UnauthenticatedError();
      }

      if (!AppRateLimits.sensitiveActions.tryRegister(`profile:${identity.id}`)) {
        throw RateLimitExceededError();
      }

      const cleanInput: UpdateProfileInput = {};
      if (params.fullName !== undefined) {
        cleanInput.fullName = InputValidator.textMaxLength(
          InputValidator.textMinLength(params.fullName, "Full name", 5),
          "Full name",
          30,
        );
      }
      if (params.phoneNumber !== undefined) {
        cleanInput.phoneNumber = InputValidator.phone(params.phoneNumber);
      }
      if (cleanInput.fullName === undefined && cleanInput.phoneNumber === undefined) {
        throw ValidationError("Enter at least one profile field to update.");
      }

      return this.authRepository.updateClientProfile(cleanInput);
    } catch (err: unknown) {
      if (err instanceof AppError) throw err;
      throw mapError(err);
    }
  }
}
