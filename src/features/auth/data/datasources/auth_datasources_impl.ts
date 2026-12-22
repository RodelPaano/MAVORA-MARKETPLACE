import { mapError, UnauthenticatedError } from "@/core/errors/app-error";
import { requireSupabase } from "@/core/services/supabase-service";
import type {
  ResetPasswordDataSourceRequest,
  SignInDataSourceRequest,
  SignUpDataSourceRequest,
} from "../dto/command/auth_command_dto";
import * as Linking from "expo-linking";
import { mapAuthSessionToModel } from "../mapper/auth_session_mapper";
import { AuthSessionModel } from "../models/auth_session_model";
import type { IAuthInterfaceCommandDataSource } from "./i_auth_abstract_datasources";

export class AuthDataSourceImpl implements IAuthInterfaceCommandDataSource {
  private async getVerifiedClient() {
    const client = requireSupabase();
    const {
      data: { user },
      error,
    } = await client.auth.getUser();
    if (error) throw mapError(error);
    if (!user) throw UnauthenticatedError();
    return client;
  }

  async signUp(request: SignUpDataSourceRequest): Promise<AuthSessionModel> {
    const client = requireSupabase();
    const { data, error } = await client.auth.signUp({
      email: request.email,
      password: request.password,
      options: {
        emailRedirectTo: Linking.createURL("/verify-email"),
        data: {
          full_name: request.fullName,
          phone_number: request.phoneNumber,
        },
      },
    });

    if (error) throw mapError(error);
    if (!data.user)
      throw new Error("Sign up succeeded but no user was returned.");

    return mapAuthSessionToModel(data.user.id, data.session !== null);
  }

  async signIn(request: SignInDataSourceRequest): Promise<AuthSessionModel> {
    const client = requireSupabase();
    const { data, error } = await client.auth.signInWithPassword({
      email: request.email,
      password: request.password,
    });

    if (error) throw mapError(error);
    if (!data.session || !data.user) {
      throw new Error("Authentication succeeded but no session was returned.");
    }

    return mapAuthSessionToModel(data.user.id, true);
  }

  async startGoogleSignIn(redirectUrl: string): Promise<{ url: string }> {
    const client = requireSupabase();
    const { data, error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectUrl,
        skipBrowserRedirect: true,
      },
    });

    if (error) throw mapError(error);
    if (!data?.url) {
      throw new Error("Google sign-in could not be started.");
    }

    return { url: data.url };
  }

  async completeGoogleSignIn(redirectUrl: string): Promise<AuthSessionModel> {
    const client = requireSupabase();
    const parsed = Linking.parse(redirectUrl);
    const queryParams = parsed.queryParams ?? {};

    const code =
      typeof queryParams.code === "string" ? queryParams.code : undefined;

    if (code) {
      const { data, error } = await client.auth.exchangeCodeForSession(code);
      if (error) throw mapError(error);
      if (!data.user) throw new Error("Google sign-in did not return a user.");
      return mapAuthSessionToModel(data.user.id, data.session !== null);
    }

    const hash = redirectUrl.includes("#")
      ? redirectUrl.split("#")[1] ?? ""
      : "";
    const hashParams = new URLSearchParams(hash);
    const accessToken =
      hashParams.get("access_token") ??
      (typeof queryParams.access_token === "string"
        ? queryParams.access_token
        : null);
    const refreshToken =
      hashParams.get("refresh_token") ??
      (typeof queryParams.refresh_token === "string"
        ? queryParams.refresh_token
        : null);

    if (accessToken && refreshToken) {
      const { data, error } = await client.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      if (error) throw mapError(error);
      if (!data.user) throw new Error("Google sign-in did not return a user.");
      return mapAuthSessionToModel(data.user.id, data.session !== null);
    }

    const sessionResult = await client.auth.getSession();
    if (sessionResult.error) throw mapError(sessionResult.error);
    if (!sessionResult.data.session?.user) {
      throw new Error("Google sign-in did not create a session.");
    }

    return mapAuthSessionToModel(
      sessionResult.data.session.user.id,
      true,
    );
  }

  async signOut(scope: "local" | "global" = "local"): Promise<void> {
    const { error } = await requireSupabase().auth.signOut({ scope });
    if (error) throw mapError(error);  }

  async getCurrentSession(): Promise<import("@supabase/supabase-js").Session | null> {
    const { data, error } = await requireSupabase().auth.getSession();
    if (error) throw mapError(error);
    return data.session ?? null;
  }

  async getCurrentUserIdentity(): Promise<{ id: string; email: string | null } | null> {
    const { data, error } = await requireSupabase().auth.getUser();
    if (error) throw mapError(error);
    if (!data.user) return null;
    return { id: data.user.id, email: data.user.email ?? null };
  }

  onAuthStateChange(callback: (session: import("@supabase/supabase-js").Session | null) => void): () => void {
    if (!requireSupabase()) return () => {};
    const { data } = requireSupabase().auth.onAuthStateChange((_event, session) => {
      callback(session ?? null);
    });
    return () => data.subscription.unsubscribe();
  }

  async resetPassword(request: ResetPasswordDataSourceRequest): Promise<void> {
    const client = requireSupabase();

    if (request.email) {
      const { error } = await client.auth.signInWithOtp({
        email: request.email,
        options: { shouldCreateUser: false },
      });
      if (error) throw mapError(error);
      return;
    }

    if (request.phone) {
      const { error } = await client.auth.signInWithOtp({
        phone: request.phone,
        options: { shouldCreateUser: false },
      });
      if (error) throw mapError(error);
      return;
    }

    throw new Error("An email or phone number is required for password reset.");
  }

  async confirmPasswordReset(request: {
    token: string;
    password: string;
    email?: string;
    phone?: string;
  }): Promise<void> {
    const client = requireSupabase();

    if (request.email) {
      const { error: verifyError } = await client.auth.verifyOtp({
        email: request.email,
        token: request.token,
        type: "email",
      });
      if (verifyError) throw mapError(verifyError);

      const { error: updateError } = await client.auth.updateUser({
        password: request.password,
      });
      if (updateError) throw mapError(updateError);
      return;
    }

    if (request.phone) {
      const { error: verifyError } = await client.auth.verifyOtp({
        phone: request.phone,
        token: request.token,
        type: "sms",
      });
      if (verifyError) throw mapError(verifyError);

      const { error: updateError } = await client.auth.updateUser({
        password: request.password,
      });
      if (updateError) throw mapError(updateError);
      return;
    }

    const { error: verifyError } = await client.auth.verifyOtp({
      token_hash: request.token,
      type: "recovery",
    });
    if (verifyError) throw mapError(verifyError);

    const { error: updateError } = await client.auth.updateUser({
      password: request.password,
    });
    if (updateError) throw mapError(updateError);
  }

  async verifyEmail(request: {
    token: string;
    type?: "signup" | "email" | "email_change";
  }): Promise<void> {
    const { error } = await requireSupabase().auth.verifyOtp({
      token_hash: request.token,
      type: request.type ?? "signup",
    });
    if (error) throw mapError(error);
  }

  // ------------------- Delete User Account from the Database ----------------------------------- //
  async deleteUserAccount(currentPassword: string): Promise<void> {
    const client = requireSupabase();

    const {
      data: { user },
      error: userError,
    } = await client.auth.getUser();

    if (userError) throw mapError(userError);
    if (!user?.email) throw UnauthenticatedError();

    const { error: reauthError } = await client.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });
    if (reauthError) throw mapError(reauthError);

    const { data, error } = await client.functions.invoke("delete-account", {
      body: {},
    });

    if (error) throw mapError(error);
    if (!data?.success) {
      throw new Error("The account deactivation could not be confirmed. Please try again.");
    }

    const { error: signOutError } = await client.auth.signOut({ scope: "local" });

    if (signOutError) throw mapError(signOutError);
  }

  async listMfaFactors() {
    const client = await this.getVerifiedClient();
    const { data, error } = await client.auth.mfa.listFactors();
    if (error) throw mapError(error);
    return data.totp.map((factor) => ({
      id: factor.id,
      friendlyName: factor.friendly_name ?? null,
      status: factor.status,
    }));
  }

  async enrollTotp(): Promise<{ factorId: string; secret: string }> {
    const client = await this.getVerifiedClient();
    const { data, error } = await client.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "MAVORA authenticator",
      issuer: "MAVORA",
    });
    if (error) throw mapError(error);
    return { factorId: data.id, secret: data.totp.secret };
  }

  async verifyTotp(factorId: string, code: string): Promise<void> {
    const client = await this.getVerifiedClient();
    const { data: challenge, error: challengeError } = await client.auth.mfa.challenge({
      factorId,
    });
    if (challengeError) throw mapError(challengeError);
    const { error } = await client.auth.mfa.verify({
      factorId,
      challengeId: challenge.id,
      code,
    });
    if (error) throw mapError(error);
  }

  async removeMfaFactor(factorId: string): Promise<void> {
    const client = await this.getVerifiedClient();
    const { error } = await client.auth.mfa.unenroll({ factorId });
    if (error) throw mapError(error);
  }

  async getMfaAssurance(): Promise<{ currentLevel: string | null; nextLevel: string | null }> {
    const client = await this.getVerifiedClient();
    const { data, error } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
    if (error) throw mapError(error);
    return { currentLevel: data.currentLevel, nextLevel: data.nextLevel };
  }
}
