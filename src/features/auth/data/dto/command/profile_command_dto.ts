// Shared fields for operations that re-authenticate the current user
export interface ReauthenticationRequest {
  currentPassword: string;
}

// Inputs used by the application/use case
export type ProfilePictureCommandDto = {
  avatarUrl?: string;
};

export type UpdateProfileDetailsCommandDto = {
  fullName?: string;
  phoneNumber?: string | null;
};

export interface UpdateProfileEmailCommandDto extends ReauthenticationRequest {
  newEmail: string;
}

export interface ChangesPasswordCommandDto extends ReauthenticationRequest {
  newPassword: string;
  confirmPassword: string;
}

// Requests used only by the data source
export type UpdateProfileDetailsDataSourceRequest = {
  fullName: string;
  phoneNumber?: string;
};

export interface UpdateProfileEmailDataSourceRequest extends ReauthenticationRequest {
  newEmail: string;
}

export interface ChangesPasswordDataSourceRequest extends ReauthenticationRequest {
  newPassword: string;
}

export type UpdateProfilePictureDataSourceRequest = {
  avatarUrl?: string;
};
