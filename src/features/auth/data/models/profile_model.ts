import type { UserRole } from "@/shared/types/auth_role_type";

// Response model for user profile data
export interface ProfileModel {
  id: string;
  fullName: string;
  role: UserRole;
  phoneNumber?: string;
  avatarUrl?: string;
  isSuspended: boolean;
  ageVerified: boolean;
  ageVerifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateProfileDetailsModel {
  fullName?: string;
  phoneNumber?: string;
}

export interface UpdateProfilePictureModel {
  avatarUrl?: string;
}