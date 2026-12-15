/**
 * Input for the unread count.
 *
 * It has no fields. The RPC `get_unread_notification_count()` takes no
 * parameters and uses the signed-in user from the session.
 */
export type GetUnreadCountQueryDto = Readonly<Record<string, never>>;
