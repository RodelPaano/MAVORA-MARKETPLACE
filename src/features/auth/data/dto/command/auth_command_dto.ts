// =======================//
// Create Client Account  //

// =======================//
export type SignUpCommandDto = {
  email: string;
  password: string;
  fullName: string;
  phoneNumber?: string;
};

// =======================//
// SignIn Client Account  //
// =======================//

export type SignInCommandDto = {
  email: string;
  password: string;
};

export type ChangePasswordCommandDto = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

// ======================= Reset password Command =========================
export type ResetPasswordCommandDto = {
  email?: string;
  phone?: string;
};

export type SignUpDataSourceRequest = {
  email: string;
  password: string;
  fullName: string;
  phoneNumber?: string;
};

export type SignInDataSourceRequest = {
  email: string;
  password: string;
};

export type ResetPasswordDataSourceRequest = {
  email?: string;
  phone?: string;
};
