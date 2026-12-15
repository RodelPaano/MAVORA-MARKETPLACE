/**
 * Input for "mark all notifications as read".
 *
 * It has no fields. The RPC `mark_all_notifications_read()` takes no
 * parameters and uses the signed-in user from the session. The client must
 * not send a recipient id.
 */
export type MarkAllReadCommandDto = Readonly<Record<string, never>>;
