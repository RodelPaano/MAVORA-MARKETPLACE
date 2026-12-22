import type { Session } from "@supabase/supabase-js";
import {
  ResetPasswordDataSourceRequest,
  SignInDataSourceRequest,
  SignUpDataSourceRequest,
} from "../dto/command/auth_command_dto";

import type { AuthSessionModel } from "../models/auth_session_model";

/**
 * Pure contract – any data‑source (Supabase, HTTP/Axios, Redis, etc.)
 * must provide these methods. No validation or business logic lives here.
 */
export interface IAuthInterfaceCommandDataSource {
  // ----- Commands (writes) -----
  signUp(request: SignUpDataSourceRequest): Promise<AuthSessionModel>;

  // ------- Google OAuth sign in/up
  startGoogleSignIn(redirectUrl: string): Promise<{ url: string }>;
  completeGoogleSignIn(redirectUrl: string): Promise<AuthSessionModel>;

  // ------- Command once you have already signUp you can SignIn
  signIn(request: SignInDataSourceRequest): Promise<AuthSessionModel>;

  // -------- For Sign Out User Account
  signOut(scope?: "local" | "global"): Promise<void>;

  // ---------- For Reset/Forgot Password
  resetPassword(request: ResetPasswordDataSourceRequest): Promise<void>;
  confirmPasswordReset(request: {
    token: string;
    password: string;
  }): Promise<void>;
  verifyEmail(request: {
    token: string;
    type?: "signup" | "email" | "email_change";
  }): Promise<void>;

  // --------- Delete User Account from the Database ----------------- //
  deleteUserAccount(currentPassword: string): Promise<void>;

  listMfaFactors(): Promise<{ id: string; friendlyName: string | null; status: string }[]>;
  enrollTotp(): Promise<{ factorId: string; secret: string }>;
  verifyTotp(factorId: string, code: string): Promise<void>;
  removeMfaFactor(factorId: string): Promise<void>;
  getMfaAssurance(): Promise<{ currentLevel: string | null; nextLevel: string | null }>;
  getCurrentSession(): Promise<Session | null>;
  getCurrentUserIdentity(): Promise<{ id: string; email: string | null } | null>;
  onAuthStateChange(callback: (session: Session | null) => void): () => void;
}
