// =======================//
// abstract Datasource   //
// =======================//
import {
  ChangesPasswordCommandDto,
  ProfilePictureCommandDto,
  UpdateProfileDetailsCommandDto,
  UpdateProfileEmailCommandDto,
} from "@/features/auth/data/dto/command/profile_command_dto";
import {
  ProfileModel,
  UpdateProfilePictureModel,
} from "@/features/auth/data/models/profile_model";

export interface IProfileCommandDataSourceInterface {
  // Input the Profile Picture
  inputProfileAvatar(
    command: ProfilePictureCommandDto,
  ): Promise<UpdateProfilePictureModel>;
  // Update Profile Info and Picture
  updateClientProfile(command: UpdateProfileDetailsCommandDto): Promise<void>;
  updateClientProfilePicture(command: ProfilePictureCommandDto): Promise<void>;
  getProfileById(id: string): Promise<ProfileModel | null>;

  //   Changes Password
  changePassword(command: ChangesPasswordCommandDto): Promise<void>;

  //   Changes Email
  changesEmail(command: UpdateProfileEmailCommandDto): Promise<void>;
}
