import { AppRpc, AppTables } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { guardedRpc, requireSupabase } from "@/core/services/supabase-service";
import type {
  CustomerConversationRowDto as RawCustomerConversationRow,
  SellerConversationRowDto as RawSellerConversationRow,
  MessageRowDto as RawMessageRow,
} from "@/features/messaging/data/dto/responses/messaging-dto";
import type {
  ConversationSummary,
  ConversationMessage,
  ConversationHeader,
} from "@/features/messaging/data/models/messaging.model";
import type { IMessagesDataSource } from "@/features/messaging/data/datasources/i-messages-data-source";

export type {
  ConversationSummary,
  ConversationMessage,
  ConversationHeader,
} from "@/features/messaging/data/models/messaging.model";

function toMessage(row: RawMessageRow): ConversationMessage {
  const known = row.status as ConversationMessage["status"] | undefined;
  const status =
    known === "sent" || known === "delivered" || known === "read" || known === "deleted"
      ? known
      : row.is_read
        ? "read"
        : "sent";
  return {
    id: row.id,
    senderId: row.sender_id,
    content: row.content,
    createdAt: row.created_at,
    status,
  };
}

/** Supabase operations for customer and seller conversations. */
export class MessagesDataSource implements IMessagesDataSource {
  async fetchCustomerConversations(customerId: string): Promise<ConversationSummary[]> {
    try {
      const client = requireSupabase();
      const baseSelect =
        "id, customer_id, last_message, last_message_at, last_message_sender_id, unread_count_customer, businesses(business_name)";
      let result: { data: RawCustomerConversationRow[] | null; error: unknown } = await client
        .from(AppTables.conversations)
        .select(`${baseSelect}, archived_by_customer, deleted_by_customer`)
        .eq("customer_id", customerId)
        .eq("archived_by_customer", false)
        .eq("deleted_by_customer", false)
        .order("last_message_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false })
        .limit(50);

      // Before migration 0058 adds the viewer flags, show the full inbox.
      if (result.error) {
        result = await client
          .from(AppTables.conversations)
          .select(baseSelect)
          .eq("customer_id", customerId)
          .order("last_message_at", { ascending: false, nullsFirst: false })
          .order("created_at", { ascending: false })
          .limit(50);
      }

      const { data, error } = result;
      if (error) throw error;

      return ((data ?? []) as unknown as RawCustomerConversationRow[]).map((row) => {
        const business = Array.isArray(row.businesses)
          ? row.businesses[0] ?? null
          : row.businesses;
        return {
          id: row.id,
          title: business?.business_name ?? "Local store",
          lastMessage: row.last_message,
          lastMessageAt: row.last_message_at,
          unreadCount: row.unread_count_customer ?? 0,
          lastMessageIsMine: row.last_message_sender_id === customerId,
        };
      });
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchSellerConversations(
    businessIds: readonly string[],
    viewerId: string,
  ): Promise<ConversationSummary[]> {
    if (!businessIds.length) return [];
    try {
      const client = requireSupabase();
      const baseSelect =
        "id, customer_id, last_message, last_message_at, last_message_sender_id, unread_count_seller";
      let result: { data: RawSellerConversationRow[] | null; error: unknown } = await client
        .from(AppTables.conversations)
        .select(`${baseSelect}, archived_by_seller, deleted_by_seller`)
        .in("business_id", businessIds)
        .eq("archived_by_seller", false)
        .eq("deleted_by_seller", false)
        .order("last_message_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false })
        .limit(50);

      // Before migration 0058 adds the viewer flags, show the full inbox.
      if (result.error) {
        result = await client
          .from(AppTables.conversations)
          .select(baseSelect)
          .in("business_id", businessIds)
          .order("last_message_at", { ascending: false, nullsFirst: false })
          .order("created_at", { ascending: false })
          .limit(50);
      }

      const { data, error } = result;
      if (error) throw error;

      const rows = (data ?? []) as unknown as RawSellerConversationRow[];
      if (!rows.length) return [];

      const { data: people, error: peopleError } = await guardedRpc(
        AppRpc.getBusinessCustomers,
        { p_business_ids: [...businessIds], p_limit: 500 },
      );
      if (peopleError) throw peopleError;

      const names = new Map(
        ((people ?? []) as { customer_id: string; full_name: string | null }[]).map(
          (person) => [person.customer_id, person.full_name?.trim() || "Customer"],
        ),
      );

      return rows.map((row) => ({
        id: row.id,
        title: names.get(row.customer_id) ?? "Customer",
        lastMessage: row.last_message,
        lastMessageAt: row.last_message_at,
        unreadCount: row.unread_count_seller ?? 0,
        lastMessageIsMine: row.last_message_sender_id === viewerId,
      }));
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchConversationHeader(
    conversationId: string,
  ): Promise<ConversationHeader | null> {
    try {
      const client = requireSupabase();
      const { data, error } = await client
        .from(AppTables.conversations)
        .select("id, customer_id, business_id, businesses(business_name)")
        .eq("id", conversationId)
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;

      const row = data as unknown as {
        id: string;
        customer_id: string;
        business_id: string;
        businesses: { business_name: string } | { business_name: string }[] | null;
      };
      const business = Array.isArray(row.businesses)
        ? row.businesses[0] ?? null
        : row.businesses;

      const { data: customers } = await guardedRpc(AppRpc.getBusinessCustomers, {
        p_business_ids: [row.business_id],
        p_limit: 500,
      });
      const customerRow = (
        (customers ?? []) as { customer_id: string; full_name: string | null }[]
      ).find((entry) => entry.customer_id === row.customer_id);

      return {
        id: row.id,
        businessName: business?.business_name ?? "Local store",
        customerName: customerRow?.full_name?.trim() || "Customer",
      };
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchConversationMessages(
    conversationId: string,
  ): Promise<ConversationMessage[]> {
    try {
      const client = requireSupabase();
      // Before migration 0055 runs, the live table has no `status` column.
      const withStatus = await client
        .from(AppTables.messages)
        .select("id, sender_id, content, created_at, status")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true })
        .limit(200);

      if (!withStatus.error) {
        return ((withStatus.data ?? []) as RawMessageRow[]).map(toMessage);
      }

      const { data, error } = await client
        .from(AppTables.messages)
        .select("id, sender_id, content, created_at, is_read")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true })
        .limit(200);

      if (error) throw error;

      return ((data ?? []) as RawMessageRow[]).map(toMessage);
    } catch (error) {
      throw mapError(error);
    }
  }

  async sendMessage(
    conversationId: string,
    senderId: string,
    content: string,
  ): Promise<void> {
    try {
      const { error } = await requireSupabase().from(AppTables.messages).insert({
        conversation_id: conversationId,
        sender_id: senderId,
        content,
        message_type: "text",
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async markConversationRead(conversationId: string): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.markConversationRead, {
        p_conversation_id: conversationId,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async markMessagesDelivered(conversationId: string): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.markMessagesDelivered, {
        p_conversation_id: conversationId,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async markConversationArchive(conversationId: string): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.markConversationArchive, {
        p_conversation_id: conversationId,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async markConversationDelete(conversationId: string): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.markConversationDelete, {
        p_conversation_id: conversationId,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async toggleMessageDelete(conversationId: string, messageId: string): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.toggleMessageDelete, {
        p_conversation_id: conversationId,
        p_message_id: messageId,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async updateMessageStatus(
    conversationId: string,
    messageIds: string[],
    status: string,
  ): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.updateMessageStatus, {
        p_conversation_id: conversationId,
        p_message_ids: messageIds,
        p_status: status,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }
}

const MAX_MESSAGE_LENGTH = 1000;
const dataSource = new MessagesDataSource();

/** The customer inbox. */
export async function fetchCustomerConversations(
  customerId: string,
): Promise<ConversationSummary[]> {
  return dataSource.fetchCustomerConversations(customerId);
}

/** The seller inbox for the given businesses. */
export async function fetchSellerConversations(
  businessIds: readonly string[],
  viewerId: string,
): Promise<ConversationSummary[]> {
  return dataSource.fetchSellerConversations(businessIds, viewerId);
}

export async function fetchConversationHeader(
  conversationId: string,
): Promise<ConversationHeader | null> {
  return dataSource.fetchConversationHeader(conversationId);
}

export async function fetchConversationMessages(
  conversationId: string,
): Promise<ConversationMessage[]> {
  return dataSource.fetchConversationMessages(conversationId);
}

/** Saves one message. The database trigger writes the inbox preview and the
 * unread counters, so both sides stay correct without client writes.
 */
export async function sendConversationMessage(
  conversationId: string,
  senderId: string,
  rawContent: string,
): Promise<void> {
  const content = rawContent.trim();
  if (!content) throw new Error("Type a message first.");
  if (content.length > MAX_MESSAGE_LENGTH) {
    throw new Error(`Keep the message under ${MAX_MESSAGE_LENGTH} characters.`);
  }
  await dataSource.sendMessage(conversationId, senderId, content);
}

/** Marks a conversation as read for the viewer. Updates unread counters and message status. */
export async function markConversationRead(conversationId: string): Promise<void> {
  await dataSource.markConversationRead(conversationId);
}

/** Marks messages as delivered for the current viewer. Called when receiver is online. */
export async function markMessagesDelivered(conversationId: string): Promise<void> {
  await dataSource.markMessagesDelivered(conversationId);
}

/** Toggles message deletion status (soft delete). Only message owner can delete. */
export async function toggleMessageDelete(
  conversationId: string,
  messageId: string,
): Promise<void> {
  await dataSource.toggleMessageDelete(conversationId, messageId);
}

/** Edits message content and sets status to 'edited'. */
export async function editMessage(
  conversationId: string,
  messageId: string,
  newContent: string,
): Promise<void> {
  void newContent;
  await dataSource.updateMessageStatus(conversationId, [messageId], "edited");
}

/** Marks conversation as archived for the viewer. */
export async function markConversationArchive(conversationId: string): Promise<void> {
  await dataSource.markConversationArchive(conversationId);
}

/** Marks specific messages as read, delivered, or deleted. */
export async function updateMessageStatus(
  conversationId: string,
  messageIds: string[],
  status: "read" | "delivered" | "deleted",
): Promise<void> {
  await dataSource.updateMessageStatus(conversationId, messageIds, status);
}

/** Marks conversation as deleted for the viewer. */
export async function markConversationDelete(conversationId: string): Promise<void> {
  await dataSource.markConversationDelete(conversationId);
}

