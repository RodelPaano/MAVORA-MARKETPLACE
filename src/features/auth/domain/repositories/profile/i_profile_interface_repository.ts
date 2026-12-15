import type {
  ChangeEmailInput,
  ChangePasswordInput,
  UpdateProfileDetailsInput,
  UpdateProfilePictureInput,
} from "@/features/auth/domain/inputs/auth_inputs";
import type { UpdateProfilePictureEntity } from "@/features/auth/domain/entities/profile_entity";

export interface IProfileInterfaceRepository {
  // Insert Profile Picture
  inputProfilePicture(
    command: UpdateProfilePictureInput,
  ): Promise<UpdateProfilePictureEntity>;
  // Update Profile Info and Profile Picture
  updateProfileDetails(command: UpdateProfileDetailsInput): Promise<void>;
  updateProfilePicture(command: UpdateProfilePictureInput): Promise<void>;

  // Changes Password
  changePassword(command: ChangePasswordInput): Promise<void>;

  // Changes Email
  changesEmail(command: ChangeEmailInput): Promise<void>;
}
