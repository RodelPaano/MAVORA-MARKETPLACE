import type {
  ConfirmPasswordResetInput,
  DeleteAccountInput,
  ResetPasswordInput,
  SignInInput,
  SignOutScope,
  SignUpInput,
  UpdateProfileInput,
  VerifyEmailInput,
} from "../inputs/auth_inputs";
import type { AuthSessionEntity } from "../entities/auth_session_entity";
import type { ProfileEntity } from "../entities/profile_entity";

export interface IAuthInterfaceRepository {
  signUp(input: SignUpInput): Promise<AuthSessionEntity>;
  signIn(input: SignInInput): Promise<AuthSessionEntity>;
  startGoogleSignIn(redirectUrl: string): Promise<{ url: string }>;
  completeGoogleSignIn(redirectUrl: string): Promise<AuthSessionEntity>;
  signOut(scope?: SignOutScope): Promise<void>;

  resetPassword(input: ResetPasswordInput): Promise<void>;
  confirmPasswordReset(input: ConfirmPasswordResetInput): Promise<void>;
  verifyEmail(input: VerifyEmailInput): Promise<void>;

  // --------- Delete User Account from the Database ----------------- //
  deleteUserAccount(input: DeleteAccountInput): Promise<void>;
  listMfaFactors(): Promise<
    { id: string; friendlyName: string | null; status: string }[]
  >;
  enrollTotp(): Promise<{ factorId: string; secret: string }>;
  verifyTotp(factorId: string, code: string): Promise<void>;
  removeMfaFactor(factorId: string): Promise<void>;
  getMfaAssurance(): Promise<{
    currentLevel: string | null;
    nextLevel: string | null;
  }>;

  updateClientProfile(input: UpdateProfileInput): Promise<void>;
  getAuthProfileById(id: string): Promise<ProfileEntity | null>;
  getCurrentSession(): Promise<import("@supabase/supabase-js").Session | null>;
  getCurrentUserIdentity(): Promise<{ id: string; email: string | null } | null>;
  onAuthStateChange(
    callback: (session: import("@supabase/supabase-js").Session | null) => void,
  ): () => void;
}
