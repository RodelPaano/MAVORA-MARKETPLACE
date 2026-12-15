import * as Linking from "expo-linking";
import { AppTables } from "@/core/constants/app-tables";
import { mapError, UnauthenticatedError } from "@/core/errors/app-error";
import { fromTable, requireSupabase } from "@/core/services/supabase-service";
import { ChangesPasswordCommandDto, ProfilePictureCommandDto, UpdateProfileDetailsCommandDto, UpdateProfileEmailCommandDto } from "@/features/auth/data/dto/command/profile_command_dto";
import { UpdateProfilePictureModel } from "@/features/auth/data/models/profile_model";
import {
  PROFILE_AVATAR_SELECT,
  PROFILE_FULL_SELECT,
} from "@/features/auth/data/selects/profile.selects";

import {
  mapProfileDataToModel,
  mapProfileDataToUpdateProfilePictureModel,
  mapUpdateProfilePictureToProfileUpdateToInsert,
  mapUpdateProfileToProfileUpdateToInsert,
  toProfileRecordDto,
} from "../../mapper/profile_mapper";
import { IProfileCommandDataSourceInterface } from "./i_profile_abstract_datasources";

export class ProfileDataSourcesImpl implements IProfileCommandDataSourceInterface {
  // Input the Profile Picture
  async inputProfileAvatar(
    command: ProfilePictureCommandDto,
  ): Promise<UpdateProfilePictureModel> {
    const client = requireSupabase();

    const {
      data: { user },
      error: userError,
    } = await client.auth.getUser();
    if (userError) throw mapError(userError);
    if (!user) throw UnauthenticatedError();

    const input = mapUpdateProfilePictureToProfileUpdateToInsert(command);

    const { data: profilePicture, error: profilePictureError } =
      await fromTable(AppTables.profiles)
        .update(input)
        .eq("id", user.id)
        .select(PROFILE_AVATAR_SELECT)
        .single();

    if (profilePictureError) throw mapError(profilePictureError);
    if (!profilePicture) {
      throw UnauthenticatedError();
    }

    return mapProfileDataToUpdateProfilePictureModel(profilePicture);
  }

  async updateClientProfile(
    command: UpdateProfileDetailsCommandDto,
  ): Promise<void> {
    const client = requireSupabase();

    // Get current user
    const {
      data: { user },
      error: userError,
    } = await client.auth.getUser();

    if (userError) throw mapError(userError);
    if (!user) throw UnauthenticatedError();

    // Map command to update object using mapper
    const updates = mapUpdateProfileToProfileUpdateToInsert(command);

    if (Object.keys(updates).length === 0) return;

    const { data, error } = await fromTable(AppTables.profiles)
      .update(updates)
      .eq("id", user.id)
      .select("id")
      .single();

    if (error) throw mapError(error);
    if (!data) throw UnauthenticatedError();
  }

  async getProfileById(id: string) {
    const { data, error } = await fromTable(AppTables.profiles)
      .select(PROFILE_FULL_SELECT)
      .eq("id", id)
      .maybeSingle();

    if (error) throw mapError(error);
    return data ? mapProfileDataToModel(toProfileRecordDto(data)) : null;
  }

  async updateClientProfilePicture(
    command: ProfilePictureCommandDto,
  ): Promise<void> {
    const client = requireSupabase();

    // Get current user
    const {
      data: { user },
      error: userError,
    } = await client.auth.getUser();

    if (userError) throw mapError(userError);
    if (!user) throw new Error("No authenticated user");

    // Map command to update object using mapper
    const updates = mapUpdateProfilePictureToProfileUpdateToInsert(command);

    const { error } = await fromTable(AppTables.profiles)
      .update(updates)
      .eq("id", user.id);

    if (error) throw mapError(error);
  }

  // Changes Password
  async changePassword(command: ChangesPasswordCommandDto): Promise<void> {
    const client = requireSupabase();
    const { data: { user }, error: userError } = await client.auth.getUser();
    if (userError) throw mapError(userError);
    if (!user?.email) throw UnauthenticatedError();

    const { error: reAuthError } = await client.auth.signInWithPassword({
      email: user.email,
      password: command.currentPassword,
    })
    if (reAuthError) throw mapError(reAuthError);

    const { error: updateError } = await client.auth.updateUser({
      password: command.newPassword,
    })
    if (updateError) throw mapError(updateError);
  }

  // changes email
  async changesEmail(command: UpdateProfileEmailCommandDto): Promise<void> {
    const client = requireSupabase();
    const { data: { user }, error: userError } = await client.auth.getUser();
    if (userError) throw mapError(userError);
    if (!user?.email) throw UnauthenticatedError();

    const { error: reAuthError } = await client.auth.signInWithPassword({
      email: user.email,
      password: command.currentPassword,
    })
    if (reAuthError) throw mapError(reAuthError);

    const { error: updateError } = await client.auth.updateUser({
      email: command.newEmail,
    }, {
      emailRedirectTo: Linking.createURL("/verify-email"),
    });
    if (updateError) throw mapError(updateError);
  }
}
