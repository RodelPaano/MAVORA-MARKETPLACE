import {
  toNotificationType,
  type NotificationEntity,
} from "@/features/notification/domain/entities/notification.entity";
import {
  DEFAULT_NOTIFICATION_LIMIT,
  MAX_NOTIFICATION_LIMIT,
  type GetNotificationsInputs,
  type NotificationCursor,
} from "@/features/notification/domain/inputs/notifications.inputs";

import type { GetNotificationsQueryDto } from "../dto/queries/get-notifications.query.dto";
import type { NotificationDto } from "../dto/responses/notification-dto";
import type { NotificationModel } from "../models/notification.model";
import { assertValidNotificationCursor } from "../validators/notification-cursor.validator";

/** Check whether an unknown value is a plain object. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Validate database timestamp strings. */
function parseTimestamp(value: unknown, field: string): Date {
  if (typeof value !== "string") {
    throw new Error(`Invalid notification ${field}.`);
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid notification ${field}.`);
  }

  return date;
}

function optionalString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

/**
 * Domain input -> query DTO.
 *
 * Clamps the page size and validates the cursor before the data source puts it
 * into a PostgREST filter.
 */
export function mapGetNotificationsInputToQueryDto(
  input: GetNotificationsInputs,
): GetNotificationsQueryDto {
  const requested = Math.trunc(input.limit ?? DEFAULT_NOTIFICATION_LIMIT);

  const limit = Number.isFinite(requested)
    ? Math.min(Math.max(requested, 1), MAX_NOTIFICATION_LIMIT)
    : DEFAULT_NOTIFICATION_LIMIT;

  let before: NotificationCursor | null = null;

  if (input.before != null) {
    assertValidNotificationCursor(input.before);

    before = {
      createdAt: input.before.createdAt,
      id: input.before.id,
    };
  }

  return {
    limit,
    unreadOnly: input.unreadOnly === true,
    before,
  };
}

/**
 * Database row -> DTO.
 *
 * Performs defensive shape checks before converting the database response.
 */
export function toNotificationDto(row: unknown): NotificationDto {
  if (
    !isRecord(row) ||
    typeof row.id !== "string" ||
    typeof row.recipient_id !== "string" ||
    typeof row.title !== "string" ||
    typeof row.body !== "string" ||
    typeof row.type !== "string" ||
    typeof row.is_read !== "boolean" ||
    typeof row.created_at !== "string"
  ) {
    throw new Error("Unexpected notification record shape.");
  }

  return {
    id: row.id,
    recipient_id: row.recipient_id,
    title: row.title,
    body: row.body,
    type: row.type,
    is_read: row.is_read,
    entity_type: optionalString(row.entity_type),
    entity_id: optionalString(row.entity_id),
    sent_at: optionalString(row.sent_at),
    created_at: row.created_at,
  };
}

/** DTO -> Model. Database naming is converted to camelCase. */
export function mapNotificationDtoToModel(
  dto: NotificationDto,
): NotificationModel {
  return {
    id: dto.id,
    recipientId: dto.recipient_id,
    type: dto.type,
    title: dto.title,
    body: dto.body,
    isRead: dto.is_read,
    entityType: dto.entity_type,
    entityId: dto.entity_id,
    sentAt: dto.sent_at ? parseTimestamp(dto.sent_at, "sent_at") : null,
    createdAt: parseTimestamp(dto.created_at, "created_at"),
  };
}

/**
 * Model -> Domain entity.
 *
 * Unknown notification types safely fall back to `system`.
 */
export function mapNotificationModelToEntity(
  model: NotificationModel,
): NotificationEntity {
  return {
    id: model.id,
    recipientId: model.recipientId,
    type: toNotificationType(model.type),
    title: model.title,
    body: model.body,
    isRead: model.isRead,
    entityType: model.entityType,
    entityId: model.entityId,
    sentAt: model.sentAt,
    createdAt: model.createdAt,
  };
}
