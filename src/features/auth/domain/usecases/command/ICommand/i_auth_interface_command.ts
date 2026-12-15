import {
  ResetPasswordInput,
  SignInInput,
  SignUpInput,
  UpdateProfileInput,
} from "@/features/auth/domain/inputs/auth_inputs";
import type { ProfileEntity } from "@/features/auth/domain/entities/profile_entity";
import { AuthSessionEntity } from "../../../entities/auth_session_entity";

export interface ISignUpCommand {
  execute(params: SignUpInput): Promise<AuthSessionEntity>;
}

export interface ISignInCommand {
  execute(params: SignInInput): Promise<AuthSessionEntity>;
}

export interface IUpdateClientProfileCommand {
  execute(params: UpdateProfileInput): Promise<ProfileEntity>;
}

export interface IResetPasswordCommand {
  execute(params: ResetPasswordInput): Promise<void>;
}
