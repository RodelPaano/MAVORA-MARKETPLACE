import { IAuthInterfaceCommandDataSource } from "@/features/auth/data/datasources/i_auth_abstract_datasources";
import {
  ConfirmPasswordResetInput,
  DeleteAccountInput,
  ResetPasswordInput,
  SignInInput,
  SignOutScope,
  SignUpInput,
  UpdateProfileInput,
  VerifyEmailInput,
} from "@/features/auth/domain/inputs/auth_inputs";
import { mapAuthSessionModelToEntity } from "@/features/auth/data/mapper/auth_session_mapper";
import { AuthSessionEntity } from "@/features/auth/domain/entities/auth_session_entity";
import type { IAuthInterfaceRepository } from "@/features/auth/domain/repositories/i_auth_interface_repository";
import { IProfileCommandDataSourceInterface } from "@/features/auth/data/datasources/profile/i_profile_abstract_datasources";
import { UpdateProfileDetailsCommandDto } from "@/features/auth/data/dto/command/profile_command_dto";
import { mapProfileModelToEntity } from "@/features/auth/data/mapper/profile_mapper";
import { ProfileEntity } from "@/features/auth/domain/entities/profile_entity";

/**
 * AuthRepositoryImpl — pure translation layer.
 *
 * DataFlow:
 *   Command → DataSource (returns raw DB row / auth result)
 *     → profile_mapper.mapProfileDataToModel (DB row → ProfileModel)
 *     → mapModelToEntity (ProfileModel → ProfileEntity)
 *     → Returned to UseCase
 */
export class AuthRepositoryImpl implements IAuthInterfaceRepository {
  constructor(
    private readonly dataSource: IAuthInterfaceCommandDataSource,
    private readonly profileDataSource: IProfileCommandDataSourceInterface,
  ) {}

  // ── Commands ──────────────────────────────────────────────────

  async signUp(input: SignUpInput): Promise<AuthSessionEntity> {
    const sessionData = await this.dataSource.signUp({
      email: input.email,
      password: input.password,
      fullName: input.fullName,
      phoneNumber: input.phoneNumber,
    });

    return mapAuthSessionModelToEntity(sessionData);
  }

  async signIn(input: SignInInput): Promise<AuthSessionEntity> {
    const sessionData = await this.dataSource.signIn({
      email: input.email,
      password: input.password,
    });

    return mapAuthSessionModelToEntity(sessionData);
  }

  async startGoogleSignIn(redirectUrl: string): Promise<{ url: string }> {
    return this.dataSource.startGoogleSignIn(redirectUrl);
  }

  async completeGoogleSignIn(redirectUrl: string): Promise<AuthSessionEntity> {
    const sessionData = await this.dataSource.completeGoogleSignIn(redirectUrl);
    return mapAuthSessionModelToEntity(sessionData);
  }

  async signOut(scope: SignOutScope = "local"): Promise<void> {
    return this.dataSource.signOut(scope);
  }

  async resetPassword(input: ResetPasswordInput): Promise<void> {
    await this.dataSource.resetPassword({ email: input.email, phone: input.phone });
  }

  async confirmPasswordReset(input: ConfirmPasswordResetInput): Promise<void> {
    await this.dataSource.confirmPasswordReset(input);
  }

  async verifyEmail(input: VerifyEmailInput): Promise<void> {
    await this.dataSource.verifyEmail(input);
  }

  // --------- Delete User Account from the Database ----------------- //
  async deleteUserAccount(input: DeleteAccountInput): Promise<void> {
    await this.dataSource.deleteUserAccount(input.currentPassword);
  }

  listMfaFactors() {
    return this.dataSource.listMfaFactors();
  }

  enrollTotp() {
    return this.dataSource.enrollTotp();
  }

  verifyTotp(factorId: string, code: string): Promise<void> {
    return this.dataSource.verifyTotp(factorId, code);
  }

  removeMfaFactor(factorId: string): Promise<void> {
    return this.dataSource.removeMfaFactor(factorId);
  }

  getMfaAssurance() {
    return this.dataSource.getMfaAssurance();
  }

  async updateClientProfile(input: UpdateProfileInput): Promise<void> {
    const command: UpdateProfileDetailsCommandDto = {
      fullName: input.fullName,
      phoneNumber: input.phoneNumber,
    };
    await this.profileDataSource.updateClientProfile(command);
  }

  async getCurrentSession() {
    return this.dataSource.getCurrentSession();
  }

  async getCurrentUserIdentity(): Promise<{ id: string; email: string | null } | null> {
    return this.dataSource.getCurrentUserIdentity();
  }

  onAuthStateChange(
    callback: (session: import("@supabase/supabase-js").Session | null) => void,
  ): () => void {
    return this.dataSource.onAuthStateChange(callback);
  }

  async getAuthProfileById(id: string): Promise<ProfileEntity | null> {
    const model = await this.profileDataSource.getProfileById(id);
    return model ? mapProfileModelToEntity(model) : null;
  }

}
