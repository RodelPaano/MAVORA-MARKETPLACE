-- ============================================================================
-- 0058: Messaging archive/delete (conversations and messages)
-- ============================================================================
-- Follows the messaging workflow:
--   - Soft delete messages (status = 'deleted'), owner only
--   - Archive a conversation for the signed-in viewer only
--   - Delete a conversation for the signed-in viewer only
--   - New messages bring the conversation back to both inboxes
--
-- Safe to run more than once. It does not delete any rows.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Per-viewer conversation flags
-- ----------------------------------------------------------------------------
ALTER TABLE public.conversations
  ADD COLUMN IF NOT EXISTS archived_by_customer BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS archived_by_seller BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS deleted_by_customer BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS deleted_by_seller BOOLEAN NOT NULL DEFAULT false;

-- ----------------------------------------------------------------------------
-- 2. Trigger: new message resets viewer flags and updates preview/counters
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.apply_new_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  UPDATE public.conversations AS c
  SET last_message = left(NEW.content, 200),
      last_message_at = NEW.created_at,
      last_message_sender_id = NEW.sender_id,
      archived_by_customer = false,
      archived_by_seller = false,
      deleted_by_customer = false,
      deleted_by_seller = false,
      unread_count_customer = CASE
        WHEN NEW.sender_id = c.customer_id THEN 0
        ELSE c.unread_count_customer + 1
      END,
      unread_count_seller = CASE
        WHEN NEW.sender_id = c.customer_id THEN c.unread_count_seller + 1
        ELSE 0
      END
  WHERE c.id = NEW.conversation_id;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_apply_new_message ON public.messages;
CREATE TRIGGER trg_apply_new_message
AFTER INSERT ON public.messages
FOR EACH ROW EXECUTE FUNCTION public.apply_new_message();

-- ----------------------------------------------------------------------------
-- 3. Helper: true when the signed-in user takes part in the conversation
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_conversation_participant(p_conversation_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.conversations c
    WHERE c.id = p_conversation_id
      AND (
        c.customer_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.businesses b
          WHERE b.id = c.business_id AND b.owner_id = auth.uid()
        )
        OR public.is_admin()
      )
  );
$$;

REVOKE ALL ON FUNCTION public.is_conversation_participant(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_conversation_participant(UUID) TO authenticated;

-- ----------------------------------------------------------------------------
-- 4. RPC: mark conversation as archived for the signed-in viewer
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.mark_conversation_archive(p_conversation_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_customer UUID;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_active_user() THEN
    RAISE EXCEPTION 'An active signed-in user is required' USING ERRCODE = '42501';
  END IF;

  IF NOT public.is_conversation_participant(p_conversation_id) THEN
    RAISE EXCEPTION 'Not authorized to archive this conversation' USING ERRCODE = '42501';
  END IF;

  SELECT customer_id INTO v_customer FROM public.conversations WHERE id = p_conversation_id;

  IF v_customer = auth.uid() THEN
    UPDATE public.conversations
    SET archived_by_customer = true, deleted_by_customer = false
    WHERE id = p_conversation_id;
  ELSE
    UPDATE public.conversations
    SET archived_by_seller = true, deleted_by_seller = false
    WHERE id = p_conversation_id;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.mark_conversation_archive(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mark_conversation_archive(UUID) TO authenticated;

-- ----------------------------------------------------------------------------
-- 5. RPC: delete conversation for the signed-in viewer (soft delete)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.mark_conversation_delete(p_conversation_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_customer UUID;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_active_user() THEN
    RAISE EXCEPTION 'An active signed-in user is required' USING ERRCODE = '42501';
  END IF;

  IF NOT public.is_conversation_participant(p_conversation_id) THEN
    RAISE EXCEPTION 'Not authorized to delete this conversation' USING ERRCODE = '42501';
  END IF;

  SELECT customer_id INTO v_customer FROM public.conversations WHERE id = p_conversation_id;

  IF v_customer = auth.uid() THEN
    UPDATE public.conversations
    SET deleted_by_customer = true, archived_by_customer = true
    WHERE id = p_conversation_id;
  ELSE
    UPDATE public.conversations
    SET deleted_by_seller = true, archived_by_seller = true
    WHERE id = p_conversation_id;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.mark_conversation_delete(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mark_conversation_delete(UUID) TO authenticated;

-- ----------------------------------------------------------------------------
-- 6. RPC: mark messages as delivered for the signed-in recipient
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.mark_messages_delivered(p_conversation_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_active_user() THEN
    RAISE EXCEPTION 'An active signed-in user is required' USING ERRCODE = '42501';
  END IF;

  IF NOT public.is_conversation_participant(p_conversation_id) THEN
    RAISE EXCEPTION 'Not authorized to open this conversation' USING ERRCODE = '42501';
  END IF;

  UPDATE public.messages
  SET status = 'delivered'
  WHERE conversation_id = p_conversation_id
    AND sender_id <> auth.uid()
    AND status = 'sent';
END;
$$;

REVOKE ALL ON FUNCTION public.mark_messages_delivered(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mark_messages_delivered(UUID) TO authenticated;

-- ----------------------------------------------------------------------------
-- 7. RPC: toggle message delete (soft delete), message owner only
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.toggle_message_delete(
  p_conversation_id UUID,
  p_message_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_sender UUID;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_active_user() THEN
    RAISE EXCEPTION 'An active signed-in user is required' USING ERRCODE = '42501';
  END IF;

  IF NOT public.is_conversation_participant(p_conversation_id) THEN
    RAISE EXCEPTION 'Not authorized to change this message' USING ERRCODE = '42501';
  END IF;

  SELECT sender_id INTO v_sender
  FROM public.messages
  WHERE id = p_message_id AND conversation_id = p_conversation_id;

  IF v_sender IS NULL THEN
    RAISE EXCEPTION 'Message not found';
  END IF;

  IF v_sender <> auth.uid() THEN
    RAISE EXCEPTION 'Only the message owner can delete this message' USING ERRCODE = '42501';
  END IF;

  UPDATE public.messages
  SET status = CASE WHEN status = 'deleted' THEN 'sent' ELSE 'deleted' END
  WHERE id = p_message_id AND conversation_id = p_conversation_id;
END;
$$;

REVOKE ALL ON FUNCTION public.toggle_message_delete(UUID, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.toggle_message_delete(UUID, UUID) TO authenticated;

-- ----------------------------------------------------------------------------
-- 8. RPC: update message status (read / delivered / deleted)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_message_status(
  p_conversation_id UUID,
  p_message_ids UUID[],
  p_status TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_active_user() THEN
    RAISE EXCEPTION 'An active signed-in user is required' USING ERRCODE = '42501';
  END IF;

  IF p_status NOT IN ('delivered', 'read', 'deleted') THEN
    RAISE EXCEPTION 'Invalid message status';
  END IF;

  IF NOT public.is_conversation_participant(p_conversation_id) THEN
    RAISE EXCEPTION 'Not authorized to change these messages' USING ERRCODE = '42501';
  END IF;

  IF p_status = 'deleted' THEN
    UPDATE public.messages
    SET status = 'deleted'
    WHERE conversation_id = p_conversation_id
      AND id = ANY(p_message_ids)
      AND sender_id = auth.uid();
  ELSE
    UPDATE public.messages
    SET status = p_status
    WHERE conversation_id = p_conversation_id
      AND id = ANY(p_message_ids)
      AND status <> 'deleted';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.update_message_status(UUID, UUID[], TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_message_status(UUID, UUID[], TEXT) TO authenticated;
