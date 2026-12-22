import type { UserRole } from "@/shared/types/auth_role_type";

export interface ProfileEntity {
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

export interface UpdateProfileDetailsEntity {
  fullName?: string;
  phoneNumber?: string;
}

export interface UpdateProfilePictureEntity {
  avatarUrl?: string;
}
