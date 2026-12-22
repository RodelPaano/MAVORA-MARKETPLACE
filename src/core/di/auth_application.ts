import { commandBus, queryBus } from "./service_locator";
import { authUseCases } from "./auth_usecases";
import { SignUpCommand } from "@/features/auth/application/commands/sign-up/sign-up.command";
import { SignUpHandler } from "@/features/auth/application/commands/sign-up/sign-up.handler";
import { SignInCommand } from "@/features/auth/application/commands/sign-in/sign-in.command";
import { SignInHandler } from "@/features/auth/application/commands/sign-in/sign-in.handler";
import { SignInWithGoogleCommand } from "@/features/auth/application/commands/sign-in-with-google/sign-in-with-google.command";
import { SignInWithGoogleHandler } from "@/features/auth/application/commands/sign-in-with-google/sign-in-with-google.handler";
import { SignOutCommand } from "@/features/auth/application/commands/sign-out/sign-out.command";
import { SignOutHandler } from "@/features/auth/application/commands/sign-out/sign-out.handler";
import { RequestPasswordResetCommand } from "@/features/auth/application/commands/reset-password/request-password-reset.command";
import { RequestPasswordResetHandler } from "@/features/auth/application/commands/reset-password/request-password-reset.handler";
import { ConfirmPasswordResetCommand } from "@/features/auth/application/commands/reset-password/confirm-password-reset.command";
import { ConfirmPasswordResetHandler } from "@/features/auth/application/commands/reset-password/confirm-password-reset.handler";
import { UpdateProfileCommand } from "@/features/auth/application/commands/update-profile/update-profile.command";
import { UpdateProfileHandler } from "@/features/auth/application/commands/update-profile/update-profile.handler";
import { VerifyEmailCommand } from "@/features/auth/application/commands/verify-email/verify-email.command";
import { VerifyEmailHandler } from "@/features/auth/application/commands/verify-email/verify-email.handler";
import { ChangePasswordCommand } from "@/features/auth/application/commands/change-password/change-password.command";
import { ChangePasswordHandler } from "@/features/auth/application/commands/change-password/change-password.handler";
import { ChangeEmailCommand } from "@/features/auth/application/commands/change-email/change-email.command";
import { ChangeEmailHandler } from "@/features/auth/application/commands/change-email/change-email.handler";
import { DeleteAccountCommand } from "@/features/auth/application/commands/delete-account/delete-account.command";
import { DeleteAccountHandler } from "@/features/auth/application/commands/delete-account/delete-account.handler";
import { GetCurrentProfileQuery } from "@/features/auth/application/queries/get-current-profile/get-current-profile.query";
import { GetCurrentProfileHandler } from "@/features/auth/application/queries/get-current-profile/get-current-profile.handler";
import { GetProfileByEmailQuery } from "@/features/auth/application/queries/get-profile-by-email/get-profile-by-email.query";
import { GetProfileByEmailHandler } from "@/features/auth/application/queries/get-profile-by-email/get-profile-by-email.handler";
import { GetProfileByIdQuery } from "@/features/auth/application/queries/get-profile-by-id/get-profile-by-id.query";
import { GetProfileByIdHandler } from "@/features/auth/application/queries/get-profile-by-id/get-profile-by-id.handler";

export function setupAuthApplication(): void {
  if (commandBus.has(SignInCommand)) return;

  commandBus.register(
    SignUpCommand,
    new SignUpHandler(authUseCases.signUp),
  );
  commandBus.register(
    SignInCommand,
    new SignInHandler(authUseCases.signIn),
  );
  commandBus.register(
    SignInWithGoogleCommand,
    new SignInWithGoogleHandler(authUseCases.signInWithGoogle),
  );
  commandBus.register(
    SignOutCommand,
    new SignOutHandler(authUseCases.signOut),
  );
  commandBus.register(
    RequestPasswordResetCommand,
    new RequestPasswordResetHandler(authUseCases.requestPasswordReset),
  );
  commandBus.register(
    ConfirmPasswordResetCommand,
    new ConfirmPasswordResetHandler(authUseCases.confirmPasswordReset),
  );
  commandBus.register(
    UpdateProfileCommand,
    new UpdateProfileHandler(authUseCases.updateProfile),
  );
  commandBus.register(
    VerifyEmailCommand,
    new VerifyEmailHandler(authUseCases.verifyEmail),
  );
  commandBus.register(
    ChangePasswordCommand,
    new ChangePasswordHandler(authUseCases.changePassword),
  );
  commandBus.register(
    ChangeEmailCommand,
    new ChangeEmailHandler(authUseCases.changeEmail),
  );
  commandBus.register(
    DeleteAccountCommand,
    new DeleteAccountHandler(authUseCases.deleteAccount),
  );

  queryBus.register(
    GetCurrentProfileQuery,
    new GetCurrentProfileHandler(authUseCases.getCurrentProfile),
  );
  queryBus.register(
    GetProfileByEmailQuery,
    new GetProfileByEmailHandler(authUseCases.getProfileByEmail),
  );
  queryBus.register(
    GetProfileByIdQuery,
    new GetProfileByIdHandler(authUseCases.getProfileById),
  );
}
