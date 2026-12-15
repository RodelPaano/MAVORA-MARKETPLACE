import { AuthSessionEntity } from "../../domain/entities/auth_session_entity";
import { AuthSessionModel } from "../models/auth_session_model";

export function mapAuthSessionModelToEntity(
  model: AuthSessionModel,
): AuthSessionEntity {
  return {
    id: model.id,
    requiresConfirmation: model.requiresConfirmation,
  };
}

/**
 * Maps Supabase auth session response to AuthSessionModel
 */
export function mapAuthSessionToModel(
  userId: string,
  hasSession: boolean,
  requiresConfirmation: boolean = false,
): AuthSessionModel {
  return {
    id: userId,
    requiresConfirmation: requiresConfirmation || !hasSession,
  };
}

// =======================//
// AuthSignUp To Profile //
// =======================//
