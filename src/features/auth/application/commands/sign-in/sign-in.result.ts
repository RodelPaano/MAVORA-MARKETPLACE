import { AuthSessionEntity } from "@/features/auth/domain/entities/auth_session_entity";

export class SignInResult {
  constructor(
    public readonly success: boolean,
    public readonly userId?: string,
    public readonly profile?: AuthSessionEntity,
    public readonly error?: string,
  ) {}
}
