/**
 * Snake case mirror of a `public.notifications` row.
 *
 * The real table columns are `entity_type`, `entity_id`, `sent_at` and
 * `created_at` (see `0018_notifications.sql`). There is no `updated_at` column.
 */
export interface NotificationDto {
  readonly id: string;
  readonly recipient_id: string;
  readonly title: string;
  readonly body: string;
  readonly type: string;
  readonly is_read: boolean;
  readonly entity_type: string | null;
  readonly entity_id: string | null;
  readonly sent_at: string | null;
  readonly created_at: string;
}
