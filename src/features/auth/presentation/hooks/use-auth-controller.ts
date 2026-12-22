import { useCallback, useRef, useState } from 'react';
import { AuthController } from '../controllers/auth.controller';
import type {
  SignUpCommandDto,
  SignInCommandDto,
  UpdateProfileCommandDto,
  ResetPasswordRequestCommandDto,
  ResetPasswordConfirmCommandDto,
  VerifyEmailCommandDto,
  ChangePasswordCommandDto,
  ChangeEmailCommandDto,
  SignOutScope,
} from '../controllers/auth.controller';

/**
 * Presentation hook — thin wrapper over AuthController.
 *
 * Owns only UI concerns (loading / error state). All business rules live
 * in the domain UseCases via the CQRS pipeline (CommandBus -> Handler -> UseCase -> Repository).
 */
export function useAuthController() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestInFlight = useRef(false);

  const run = useCallback(
    async <T>(action: () => Promise<T>, fallbackMessage: string): Promise<T> => {
      if (requestInFlight.current) return undefined as T;
      requestInFlight.current = true;
      setIsLoading(true);
      setError(null);
      try {
        return await action();
      } catch (err) {
        const message = err instanceof Error ? err.message : fallbackMessage;
        setError(message);
        throw err;
      } finally {
        requestInFlight.current = false;
        setIsLoading(false);
      }
    },
    [],
  );

  const signUp = useCallback(
    (input: SignUpCommandDto) =>
      run(() => AuthController.signUp(input), 'Unable to create account.'),
    [run],
  );

  const signIn = useCallback(
    (input: SignInCommandDto) =>
      run(() => AuthController.signIn(input), 'Unable to sign in.'),
    [run],
  );

  const signInWithGoogle = useCallback(
    (redirectUrl: string) =>
      run(
        () => AuthController.signInWithGoogle(redirectUrl),
        'Unable to start Google sign-in.',
      ),
    [run],
  );

  const completeGoogleSignIn = useCallback(
    (redirectUrl: string) =>
      run(
        () => AuthController.completeGoogleSignIn(redirectUrl),
        'Unable to complete Google sign-in.',
      ),
    [run],
  );

  const signOut = useCallback(
    (scope: SignOutScope = 'local') =>
      run(() => AuthController.signOut(scope), 'Unable to sign out.'),
    [run],
  );

  const deleteAccount = useCallback(
    (currentPassword: string) =>
      run(() => AuthController.deleteAccount(currentPassword), 'Unable to delete account.'),
    [run],
  );

  const changePassword = useCallback(
    (input: ChangePasswordCommandDto) =>
      run(() => AuthController.changePassword(input), 'Unable to change password.'),
    [run],
  );

  const changeEmail = useCallback(
    (input: ChangeEmailCommandDto) =>
      run(() => AuthController.changeEmail(input), 'Unable to change email.'),
    [run],
  );

  const listMfaFactors = useCallback(
    () => run(() => AuthController.listMfaFactors(), 'Unable to load MFA factors.'),
    [run],
  );

  const enrollTotp = useCallback(
    () => run(() => AuthController.enrollTotp(), 'Unable to set up an authenticator.'),
    [run],
  );

  const verifyTotp = useCallback(
    (factorId: string, code: string) =>
      run(() => AuthController.verifyTotp(factorId, code), 'Unable to verify authenticator code.'),
    [run],
  );

  const removeMfaFactor = useCallback(
    (factorId: string) =>
      run(() => AuthController.removeMfaFactor(factorId), 'Unable to remove MFA factor.'),
    [run],
  );

  const requestPasswordReset = useCallback(
    (input: ResetPasswordRequestCommandDto) =>
      run(
        () => AuthController.requestPasswordReset(input),
        'Unable to request password reset.',
      ),
    [run],
  );

  const confirmPasswordReset = useCallback(
    (input: ResetPasswordConfirmCommandDto) =>
      run(
        () => AuthController.confirmPasswordReset(input),
        'Unable to confirm password reset.',
      ),
    [run],
  );

  const updateProfile = useCallback(
    (input: UpdateProfileCommandDto) =>
      run(() => AuthController.updateProfile(input), 'Unable to update profile.'),
    [run],
  );

  const verifyEmail = useCallback(
    (input: VerifyEmailCommandDto) =>
      run(() => AuthController.verifyEmail(input), 'Unable to verify email.'),
    [run],
  );

  const getCurrentProfile = useCallback(
    () => run(() => AuthController.getCurrentProfile(), 'Unable to load profile.'),
    [run],
  );

  const getProfileById = useCallback(
    (id: string) =>
      run(() => AuthController.getProfileById(id), 'Unable to load profile.'),
    [run],
  );

  const getProfileByEmail = useCallback(
    (email: string) =>
      run(() => AuthController.getProfileByEmail(email), 'Unable to load profile.'),
    [run],
  );

  return {
    isLoading,
    error,
    signInWithGoogle,
    completeGoogleSignIn,
    signUp,
    signIn,
    signOut,
    deleteAccount,
    changePassword,
    changeEmail,
    requestPasswordReset,
    confirmPasswordReset,
    updateProfile,
    verifyEmail,
    getCurrentProfile,
    getProfileById,
    getProfileByEmail,
    listMfaFactors,
    enrollTotp,
    verifyTotp,
    removeMfaFactor,
  };
}
