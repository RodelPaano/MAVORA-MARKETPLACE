import { AuthDataSourceImpl } from "@/features/auth/data/datasources/auth_datasources_impl";
import { ProfileDataSourcesImpl } from "@/features/auth/data/datasources/profile/profile_datasources_imp";
import { AuthRepositoryImpl } from "@/features/auth/data/repositories/auth.repository.impl";
import { ProfileRepositoryImp } from "@/features/auth/data/repositories/profile/profile_repository_imp";
import { ChangeEmailUseCase } from "@/features/auth/domain/usecases/command/change_email_usecase";
import { ChangePasswordUseCase } from "@/features/auth/domain/usecases/command/change_password_usecase";
import { ConfirmPasswordResetUseCase } from "@/features/auth/domain/usecases/command/confirm_password_reset_usecase";
import { DeleteAccountUseCase } from "@/features/auth/domain/usecases/command/delete_account_usecase";
import { RequestPasswordResetUseCase } from "@/features/auth/domain/usecases/command/request_password_reset_usecase";
import { SignInUseCase } from "@/features/auth/domain/usecases/command/sign_in_command_usecase";
import { SignInWithGoogleUseCase } from "@/features/auth/domain/usecases/command/sign_in_with_google_usecase";
import { SignOutUseCase } from "@/features/auth/domain/usecases/command/sign_out_command_usecase";
import { SignUpUseCase } from "@/features/auth/domain/usecases/command/sign_up_command_usecase";
import { UpdateProfileUseCase } from "@/features/auth/domain/usecases/command/update_profile_usecase";
import { VerifyEmailUseCase } from "@/features/auth/domain/usecases/command/verify_email_usecase";
import { GetCurrentProfileUseCase } from "@/features/auth/domain/usecases/query/get_current_profile.usecase";
import { GetProfileByEmailUseCase, GetProfileByIdUseCase } from "@/features/auth/domain/usecases/query/get-profile-by-email.use-case";

const authRepository = new AuthRepositoryImpl(
  new AuthDataSourceImpl(),
  new ProfileDataSourcesImpl(),
);
const profileRepository = new ProfileRepositoryImp(new ProfileDataSourcesImpl());

export const authUseCases = {
  signUp: new SignUpUseCase(authRepository),
  signIn: new SignInUseCase(authRepository),
  signInWithGoogle: new SignInWithGoogleUseCase(authRepository),
  requestPasswordReset: new RequestPasswordResetUseCase(authRepository),
  confirmPasswordReset: new ConfirmPasswordResetUseCase(authRepository),
  updateProfile: new UpdateProfileUseCase(authRepository),
  verifyEmail: new VerifyEmailUseCase(authRepository),
  signOut: new SignOutUseCase(authRepository),
  deleteAccount: new DeleteAccountUseCase(authRepository),
  changePassword: new ChangePasswordUseCase(profileRepository),
  changeEmail: new ChangeEmailUseCase(profileRepository),
  getCurrentProfile: new GetCurrentProfileUseCase(authRepository),
  getProfileById: new GetProfileByIdUseCase(authRepository),
  getProfileByEmail: new GetProfileByEmailUseCase(authRepository),
  listMfaFactors: () => authRepository.listMfaFactors(),
  enrollTotp: () => authRepository.enrollTotp(),
  verifyTotp: (factorId: string, code: string) =>
    authRepository.verifyTotp(factorId, code),
  removeMfaFactor: (factorId: string) => authRepository.removeMfaFactor(factorId),
  getMfaAssurance: () => authRepository.getMfaAssurance(),
  getCurrentSession: () => authRepository.getCurrentSession(),
  onAuthStateChange: (
    callback: (session: import("@supabase/supabase-js").Session | null) => void,
  ) => authRepository.onAuthStateChange(callback),
};
