/**
 * Columns of `public.notifications` used by the list and count queries.
 * Every name here must exist in `0018_notifications.sql`.
 */
export const NOTIFICATION_LIST_SELECT =
  "id,recipient_id,title,body,type,entity_type,entity_id,is_read,sent_at,created_at" as const;
