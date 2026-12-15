/**
 * UUID check shared by every feature.
 *
 * Only RFC 4122 shaped UUIDs pass. This keeps client-side checks close to the
 * `uuid` column type so a malformed id is rejected before it reaches Supabase.
 */
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}
