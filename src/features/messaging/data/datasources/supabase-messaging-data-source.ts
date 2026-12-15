import { AppTables } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { fromTable } from "@/core/services/supabase-service";

import type {
  ConversationDto,
  MessageDto,
} from "../dto/responses/conversation-dto";
import type { IMessagingDataSource } from "./messaging-data-source";

/**
 * RLS already limits both tables to the signed-in customer and the seller,
 * so this class only reads and writes rows. It never trusts a client role.
 */
export class SupabaseMessagingDataSource implements IMessagingDataSource {
  async findOrCreateConversation(
    customerId: string,
    businessId: string,
  ): Promise<ConversationDto> {
    try {
      const existing = await this.findConversation(customerId, businessId);
      if (existing) return existing;

      const { data, error } = await fromTable(AppTables.conversations)
        .insert({ customer_id: customerId, business_id: businessId })
        .select("*")
        .single();

      if (error) {
        // A double tap can race the unique (customer_id, business_id) rule.
        if ((error as { code?: string }).code === "23505") {
          const retried = await this.findConversation(customerId, businessId);
          if (retried) return retried;
        }
        throw error;
      }

      return data as ConversationDto;
    } catch (error) {
      throw mapError(error);
    }
  }

  async insertMessage(input: {
    conversationId: string;
    senderId: string;
    content: string;
  }): Promise<MessageDto> {
    try {
      const { data, error } = await fromTable(AppTables.messages)
        .insert({
          conversation_id: input.conversationId,
          sender_id: input.senderId,
          content: input.content,
          message_type: "text",
        })
        .select("*")
        .single();

      if (error) throw error;

      // The database trigger keeps the inbox preview and unread counts in sync.
      return data as MessageDto;
    } catch (error) {
      throw mapError(error);
    }
  }

  private async findConversation(
    customerId: string,
    businessId: string,
  ): Promise<ConversationDto | null> {
    const { data, error } = await fromTable(AppTables.conversations)
      .select("*")
      .eq("customer_id", customerId)
      .eq("business_id", businessId)
      .maybeSingle();

    if (error) throw error;
    return (data as ConversationDto | null) ?? null;
  }
}
