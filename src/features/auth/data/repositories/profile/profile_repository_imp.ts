import type { IProfileCommandDataSourceInterface } from "@/features/auth/data/datasources/profile/i_profile_abstract_datasources";
import type {
  ChangesPasswordCommandDto,
  UpdateProfileDetailsCommandDto,
  ProfilePictureCommandDto,
  UpdateProfileEmailCommandDto,
} from "@/features/auth/data/dto/command/profile_command_dto";
import { mapInsertProfilePictureModelToEntity } from "@/features/auth/data/mapper/profile_mapper";
import type {
  ChangeEmailInput,
  ChangePasswordInput,
  UpdateProfileDetailsInput,
  UpdateProfilePictureInput,
} from "@/features/auth/domain/inputs/auth_inputs";
import type { IProfileInterfaceRepository } from "@/features/auth/domain/repositories/profile/i_profile_interface_repository";
import type { UpdateProfilePictureEntity } from "@/features/auth/domain/entities/profile_entity";

export class ProfileRepositoryImp implements IProfileInterfaceRepository {
  constructor(private readonly dataSource: IProfileCommandDataSourceInterface) {}

  async inputProfilePicture(
    command: UpdateProfilePictureInput,
  ): Promise<UpdateProfilePictureEntity> {
    const request: ProfilePictureCommandDto = { avatarUrl: command.avatarUrl };
    const model = await this.dataSource.inputProfileAvatar(request);
    return mapInsertProfilePictureModelToEntity(model);
  }

  async updateProfileDetails(
    command: UpdateProfileDetailsInput,
  ): Promise<void> {
    const request: UpdateProfileDetailsCommandDto = {
      fullName: command.fullName,
      phoneNumber: command.phoneNumber,
    };
    await this.dataSource.updateClientProfile(request);
  }

  async updateProfilePicture(
    command: UpdateProfilePictureInput,
  ): Promise<void> {
    const request: ProfilePictureCommandDto = { avatarUrl: command.avatarUrl };
    await this.dataSource.updateClientProfilePicture(request);
  }

  async changePassword(input: ChangePasswordInput): Promise<void> {
    const command: ChangesPasswordCommandDto = {
      currentPassword: input.currentPassword,
      newPassword: input.newPassword,
      confirmPassword: input.confirmPassword,
    };
    await this.dataSource.changePassword(command);
  }

  async changesEmail(input: ChangeEmailInput): Promise<void> {
    const command: UpdateProfileEmailCommandDto = {
      currentPassword: input.currentPassword,
      newEmail: input.newEmail,
    };
    await this.dataSource.changesEmail(command);
  }
}
