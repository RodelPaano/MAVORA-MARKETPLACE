export type SignUpInput = {
  email: string;
  password: string;
  fullName: string;
  phoneNumber?: string;
};

export type SignInInput = {
  email: string;
  password: string;
};

export type ResetPasswordInput = {
  email?: string;
  phone?: string;
};

export type UpdateProfileInput = {
  fullName?: string;
  phoneNumber?: string | null;
};

export type ConfirmPasswordResetInput = {
  token: string;
  password: string;
  email?: string;
  phone?: string;
};

export type VerifyEmailInput = {
  token: string;
  type?: "signup" | "email" | "email_change";
};

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export type ChangeEmailInput = {
  currentPassword: string;
  newEmail: string;
};

export type SignOutScope = "local" | "global";

export type DeleteAccountInput = {
  currentPassword: string;
};

export type UpdateProfileDetailsInput = {
  fullName?: string;
  phoneNumber?: string | null;
};

export type UpdateProfilePictureInput = {
  avatarUrl?: string;
};
