import { useCallback, useEffect, useState } from "react";
import type { ConversationHeader, ConversationMessage } from "@/features/messaging/presentation/controllers/messages.controller";
import {
  fetchConversationHeader,
  fetchConversationMessages,
  markConversationRead,
  sendConversationMessage,
  toggleMessageDelete,
} from "@/features/messaging/presentation/controllers/messages.controller";

export function useConversationMessages(conversationId: string | undefined) {
  const [header, setHeader] = useState<ConversationHeader | null>(null);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(conversationId));
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!conversationId) {
      setHeader(null);
      setMessages([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const [nextHeader, nextMessages] = await Promise.all([
        fetchConversationHeader(conversationId),
        fetchConversationMessages(conversationId),
      ]);
      setHeader(nextHeader);
      setMessages(nextMessages);
      await markConversationRead(conversationId);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load messages.");
    } finally {
      setIsLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const sendMessage = useCallback(
    async (senderId: string, content: string) => {
      if (!conversationId) return false;
      try {
        await sendConversationMessage(conversationId, senderId, content);
        await reload();
        return true;
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to send message.");
        return false;
      }
    },
    [conversationId, reload],
  );

  const deleteMessage = useCallback(
    async (messageId: string) => {
      if (!conversationId) return;
      await toggleMessageDelete(conversationId, messageId);
      await reload();
    },
    [conversationId, reload],
  );

  return { header, messages, isLoading, error, reload, sendMessage, deleteMessage };
}
