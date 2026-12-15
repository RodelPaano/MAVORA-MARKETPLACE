import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type { NotificationCursor } from "@/features/notification/domain/inputs/notifications.inputs";

/**
 * Cursor for the notification keyset pagination.
 *
 * The cursor values are put into a PostgREST `or` filter, so every value must
 * be checked against a strict pattern. A loose cursor would let a caller add
 * filter syntax to the query. Only `Z` or `±hh:mm` timestamps and UUIDs pass.
 */
const ISO_TIMESTAMP_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isValidNotificationCursor(
  value: unknown,
): value is NotificationCursor {
  if (!isRecord(value)) return false;

  const { createdAt, id } = value;

  if (typeof createdAt !== "string" || !ISO_TIMESTAMP_PATTERN.test(createdAt)) {
    return false;
  }

  if (!Number.isFinite(Date.parse(createdAt))) return false;

  return isUuid(id);
}

/**
 * Throws a safe {@link ValidationError} when the cursor is not valid.
 */
export function assertValidNotificationCursor(
  value: unknown,
): asserts value is NotificationCursor {
  if (!isValidNotificationCursor(value)) {
    throw ValidationError("Invalid notification cursor.");
  }
}

/**
 * Returns `null` for no cursor, or a validated copy of the cursor.
 */
export function parseNotificationCursor(
  value?: unknown,
): NotificationCursor | null {
  if (value == null) return null;

  assertValidNotificationCursor(value);

  return {
    createdAt: value.createdAt,
    id: value.id,
  };
}
