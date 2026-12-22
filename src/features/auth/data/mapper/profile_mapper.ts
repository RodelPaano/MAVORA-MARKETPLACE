import {
  cleanObject,
  toBoolean,
  toDate,
  toOptionalString,
  toStringValue,
} from "@/core/utils/mapper_utils";
import { ValidationError } from "@/core/errors/app-error";
import type { UserRole } from "@/shared/types/auth_role_type";
import {
  ProfileEntity,
  UpdateProfileDetailsEntity,
  UpdateProfilePictureEntity,
} from "../../domain/entities/profile_entity";
import type { ProfileRecordDto } from "../dto/responses/profile_record_dto";
import {
  ProfilePictureCommandDto,
  UpdateProfileDetailsCommandDto,
} from "../dto/command/profile_command_dto";
import {
  ProfileModel,
  UpdateProfileDetailsModel,
  UpdateProfilePictureModel,
} from "../models/profile_model";
export function toUserRole(value: unknown): UserRole {
  if (typeof value === "string") {
    switch (value.trim().toLowerCase()) {
      case "seller":
        return "seller";
      case "admin":
        return "admin";
      case "customer":
        return "customer";
    }
  }
  throw ValidationError("The account profile contains an unsupported role.");
}

// ============= Model to Domain Entity =============
export function mapProfileModelToEntity(model: ProfileModel): ProfileEntity {
  return {
    id: model.id,
    fullName: model.fullName,
    role: model.role,
    phoneNumber: model.phoneNumber,
    avatarUrl: model.avatarUrl,
    isSuspended: model.isSuspended,
    ageVerified: model.ageVerified,
    ageVerifiedAt: model.ageVerifiedAt,
    createdAt: model.createdAt,
    updatedAt: model.updatedAt,
  };
}

export function mapUpdateProfileDetailsModelToEntity(model: UpdateProfileDetailsModel): UpdateProfileDetailsEntity {
  return {
    fullName: model.fullName,
    phoneNumber: model.phoneNumber,
  }
}

export function mapInsertProfilePictureModelToEntity(model: UpdateProfilePictureModel): UpdateProfilePictureEntity {
  return {
    avatarUrl: model.avatarUrl,
  }
}

// ============= Database/API Data to Model =============
export function toProfileRecordDto(data: unknown): ProfileRecordDto {
  if (typeof data !== "object" || data === null) {
    throw ValidationError("The account profile response is invalid.");
  }

  const record = data as Record<string, unknown>;
  const requiredString = (key: string) => {
    const value = record[key];
    if (typeof value !== "string") {
      throw ValidationError("The account profile response is invalid.");
    }
    return value;
  };
  const nullableString = (key: string) => {
    const value = record[key];
    if (value !== null && typeof value !== "string") {
      throw ValidationError("The account profile response is invalid.");
    }
    return value;
  };
  const isSuspended = record.is_suspended;
  if (typeof isSuspended !== "boolean") {
    throw ValidationError("The account profile response is invalid.");
  }
  const ageVerified = record.age_verified;
  const ageVerifiedAt = record.age_verified_at;

  return {
    id: requiredString("id"),
    role: requiredString("role"),
    full_name: requiredString("full_name"),
    phone_number: nullableString("phone_number"),
    avatar_url: nullableString("avatar_url"),
    is_suspended: isSuspended,
    ...(typeof ageVerified === "boolean" ? { age_verified: ageVerified } : {}),
    ...(ageVerifiedAt === null || typeof ageVerifiedAt === "string" ? { age_verified_at: ageVerifiedAt as string | null } : {}),
    created_at: requiredString("created_at"),
    updated_at: requiredString("updated_at"),
  };
}

export function mapProfileDataToModel(data: ProfileRecordDto): ProfileModel {
  return {
    id: toStringValue(data.id),
    fullName: toStringValue(data.full_name),
    role: toUserRole(data.role),
    phoneNumber: toOptionalString(data.phone_number),
    avatarUrl: toOptionalString(data.avatar_url),
    isSuspended: toBoolean(data.is_suspended),
    ageVerified: data.age_verified === true,
    ageVerifiedAt: data.age_verified_at ? toDate(data.age_verified_at) : undefined,
    createdAt: toDate(data.created_at),
    updatedAt: toDate(data.updated_at),
  };
}

/**
 * Maps UpdateClientProfileCommandDto to a profile row update object for the profiles table.
 */
export function mapUpdateProfileToProfileUpdateToInsert(
  command: UpdateProfileDetailsCommandDto,
) {
  return {
    ...(command.fullName !== undefined
      ? { full_name: toOptionalString(command.fullName) }
      : {}),
    ...(command.phoneNumber !== undefined
      ? { phone_number: command.phoneNumber }
      : {}),
  };
}

/**
 * Maps UpdateClientProfilePictureCommandDto to a profile row update object for the profiles table.
 */
export function mapUpdateProfilePictureToProfileUpdateToInsert(
  command: ProfilePictureCommandDto,
) {
  return cleanObject({
    avatar_url: toOptionalString(command.avatarUrl),
  });
}

// ============= Database API to Model (for return values) =============
/**
 * Maps profile database data to UpdateProfilePictureModel.
 * Used when fetching current avatar URL for return value.
 */
export function mapProfileDataToUpdateProfilePictureModel(
  data: Pick<ProfileRecordDto, "avatar_url">,
): UpdateProfilePictureModel {
  return {
    avatarUrl: toOptionalString(data.avatar_url),
  };
}

// ============== Database Api to UpdateProfileDetailsModel ================= //
export function mapUpdatedProfileDetailsModel(
  data: Pick<ProfileRecordDto, "full_name" | "phone_number">,
): UpdateProfileDetailsModel {
  return {
    fullName: toStringValue(data.full_name),
    phoneNumber: toOptionalString(data.phone_number),
  };
}