import { AppError, mapError } from "@/core/errors/app-error";
import { authUseCases } from "@/core/di/auth_usecases";
import { ProfileEntity } from "@/features/auth/domain/entities/profile_entity";

const {
  signUp: signUpUC,
  signIn: signInUC,
  requestPasswordReset: requestPasswordResetUC,
  confirmPasswordReset: confirmPasswordResetUC,
  updateProfile: updateProfileUC,
  verifyEmail: verifyEmailUC,
  signOut: signOutUC,
  deleteAccount: deleteAccountUC,
  changePassword: changePasswordUC,
  changeEmail: changeEmailUC,
  getCurrentProfile: getCurrentProfileUC,
  getProfileById: getProfileByIdUC,
  getProfileByEmail: getProfileByEmailUC,
} = authUseCases;

// DTOs (keep in sync with data/dto/command/auth_command_dto.ts)
export type SignUpCommandDto = {
  email: string;
  password: string;
  fullName: string;
  phoneNumber?: string;
};

export type SignInCommandDto = {
  email: string;
  password: string;
};

export type ResetPasswordRequestCommandDto = {
  email?: string;
  phone?: string;
};

export type ResetPasswordConfirmCommandDto = {
  token: string;
  password: string;
};

export type UpdateProfileCommandDto = {
  fullName?: string;
  phoneNumber?: string | null;
};

export type VerifyEmailCommandDto = {
  token: string;
  type?: "signup" | "email" | "email_change";
};

export type ChangePasswordCommandDto = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export type ChangeEmailCommandDto = {
  currentPassword: string;
  newEmail: string;
};

export type SignOutScope = "local" | "global";

export type MfaFactor = {
  id: string;
  friendlyName: string | null;
  status: string;
};

export type AuthResult = {
  success: boolean;
  userId?: string;
  requiresConfirmation?: boolean;
  error?: string;
};

export type ProfileResult = {
  success: boolean;
  profile?: ProfileEntity | null;
  error?: string;
};

export type SessionResult = {
  success: boolean;
  session?: import("@supabase/supabase-js").Session | null;
  user?: import("@supabase/supabase-js").User | null;
  error?: string;
};

export class AuthController {
  /**
   * Handle user sign up
   */
  static async signUp(command: SignUpCommandDto): Promise<AuthResult> {
    try {
      const result = await signUpUC.execute(command);
      return {
        success: true,
        userId: result.id,
        requiresConfirmation: result.requiresConfirmation === true,
      };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  /**
   * Handle user sign in
   */
  static async signIn(command: SignInCommandDto): Promise<AuthResult> {
    try {
      const result = await signInUC.execute(command);
      return { success: true, userId: result.id };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  /**
   * Start Google OAuth sign in/up and return the provider URL.
   */
  static async signInWithGoogle(redirectUrl: string): Promise<{
    success: boolean;
    url?: string;
    error?: string;
  }> {
    try {
      const url = await authUseCases.signInWithGoogle.getAuthorizationUrl(
        redirectUrl,
      );
      return { success: true, url };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  /**
   * Complete Google OAuth after the browser redirect returns.
   */
  static async completeGoogleSignIn(redirectUrl: string): Promise<AuthResult> {
    try {
      const result = await authUseCases.signInWithGoogle.completeSignIn(
        redirectUrl,
      );
      return { success: true, userId: result.id };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  /**
   * Handle password reset request
   */
  static async requestPasswordReset(
    command: ResetPasswordRequestCommandDto,
  ): Promise<AuthResult> {
    try {
      await requestPasswordResetUC.execute(command);
      return { success: true };
    } catch (err: unknown) {
      const error = err instanceof AppError ? err : mapError(err);
      if (error.kind !== "validation" && error.kind !== "rate_limit") {
        return { success: true };
      }
      return { success: false, error: error.message };
    }
  }

  /**
   * Handle password reset confirmation
   */
  static async confirmPasswordReset(
    command: ResetPasswordConfirmCommandDto,
  ): Promise<AuthResult> {
    try {
      await confirmPasswordResetUC.execute(command);
      return { success: true };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  /**
   * Handle email verification
   */
  static async verifyEmail(
    command: VerifyEmailCommandDto,
  ): Promise<AuthResult> {
    try {
      await verifyEmailUC.execute(command);
      return { success: true };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  /**
   * Handle profile update
   */
  static async updateProfile(
    command: UpdateProfileCommandDto,
  ): Promise<ProfileResult> {
    try {
      await updateProfileUC.execute(command);
      return { success: true };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  /**
   * Handle user sign out
   */
  static async signOut(scope: SignOutScope = "local"): Promise<AuthResult> {
    try {
      await signOutUC.execute(scope);
      return { success: true };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  static async deleteAccount(currentPassword: string): Promise<AuthResult> {
    try {
      await deleteAccountUC.execute({ currentPassword });
      return { success: true };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  static async changePassword(command: ChangePasswordCommandDto): Promise<AuthResult> {
    try {
      await changePasswordUC.execute(command);
      return { success: true };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  static async changeEmail(command: ChangeEmailCommandDto): Promise<AuthResult> {
    try {
      await changeEmailUC.execute(command);
      return { success: true };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  static async listMfaFactors(): Promise<{ success: boolean; factors?: MfaFactor[]; error?: string }> {
    try {
      const factors = await authUseCases.listMfaFactors();
      return { success: true, factors };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  static async enrollTotp(): Promise<{ success: boolean; factorId?: string; secret?: string; error?: string }> {
    try {
      const result = await authUseCases.enrollTotp();
      return { success: true, ...result };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  static async verifyTotp(factorId: string, code: string): Promise<AuthResult> {
    try {
      await authUseCases.verifyTotp(factorId, code);
      return { success: true };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  static async removeMfaFactor(factorId: string): Promise<AuthResult> {
    try {
      await authUseCases.removeMfaFactor(factorId);
      return { success: true };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  static async getMfaAssurance(): Promise<{ success: boolean; currentLevel?: string | null; nextLevel?: string | null; error?: string }> {
    try {
      const assurance = await authUseCases.getMfaAssurance();
      return { success: true, ...assurance };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  /**
   * Get current user profile
   */
  static async getCurrentProfile(): Promise<ProfileResult> {
    try {
      const profile = await getCurrentProfileUC.execute();
      return { success: true, profile };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  /**
   * Get profile by ID
   */
  static async getProfileById(id: string): Promise<ProfileResult> {
    try {
      const profile = await getProfileByIdUC.execute(id);
      return { success: true, profile };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  /**
   * Get profile by email
   */
  static async getProfileByEmail(email: string): Promise<ProfileResult> {
    try {
      const profile = await getProfileByEmailUC.execute(email);
      return { success: true, profile };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  /**
   * Get current session (used by provider initial load).
   * Goes through DataSource -> Repository, not direct Supabase in presentation.
   */
  static async getCurrentSession(): Promise<SessionResult> {
    try {
      const session = await authUseCases.getCurrentSession();
      // Session type from Supabase includes user, but we guard against null
      const user = session?.user ?? null;
      return { success: true, session, user };
    } catch (err: unknown) {
      return { success: false, error: mapError(err).message };
    }
  }

  /**
   * Subscribe to auth state changes through the data layer.
   * Returns an unsubscribe function.
   */
  static subscribeToAuthChanges(
    callback: (session: import("@supabase/supabase-js").Session | null) => void,
  ): () => void {
    try {
      return authUseCases.onAuthStateChange(callback);
    } catch {
      return () => {};
    }
  }
}
