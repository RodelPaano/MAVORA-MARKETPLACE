import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import {
  fetchSellerConversations,
  markConversationArchive,
  markConversationDelete,
  type ConversationSummary,
} from "@/features/messaging/presentation/controllers/messages.controller";
import { ConversationRow } from "@/features/messaging/presentation/components/conversation-row";
import {
  fetchSellerBusinesses,
  type SellerBusiness,
} from "@/features/seller/presentation/controllers/seller.controller";
import { useSellerWorkspace } from "@/features/seller/presentation/layouts/seller-workspace-layout";

export default function SellerMessagesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const workspace = useSellerWorkspace();
  const isUnlocked = workspace.features.has("messaging");

  const [businesses, setBusinesses] = useState<SellerBusiness[]>([]);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(userId));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;

    let active = true;

    fetchSellerBusinesses(userId)
      .then((result) => {
        if (!active) return;

        setBusinesses(result);
        setBusinessId((current) => current ?? result[0]?.id ?? null);

        if (!result.length) setIsLoading(false);
      })
      .catch((cause: unknown) => {
        if (!active) return;

        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to load your businesses.",
        );
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const load = useCallback(
    async (showSpinner = true) => {
      if (!userId || !businessId) return;

      if (showSpinner) setIsLoading(true);

      try {
        const result = await fetchSellerConversations([businessId], userId);
        setError(null);
        setConversations(result);
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to load your messages.",
        );
      } finally {
        setIsLoading(false);
      }
    },
    [businessId, userId],
  );

  useEffect(() => {
    if (!userId || !businessId) return;

    let active = true;

    fetchSellerConversations([businessId], userId)
      .then((result) => {
        if (!active) return;

        setError(null);
        setConversations(result);
      })
      .catch((cause) => {
        if (!active) return;

        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to load your messages.",
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [businessId, userId]);

  // Reload when returning from a conversation so the row badge clears.
  useFocusEffect(
    useCallback(() => {
      void load(false);
    }, [load]),
  );

  if (!workspace.isLoading && !isUnlocked) {
    return (
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.eyebrow}>SELLER WORKSPACE</Text>
        <Text style={styles.title}>Messages</Text>
        <View style={styles.lockedCard}>
          <Ionicons
            name="lock-closed-outline"
            size={28}
            color={MavoraColors.secondary}
          />
          <Text style={styles.lockedTitle}>Business Plus feature</Text>
          <Text style={styles.secondaryText}>
            Customer chat is part of Business Plus. Upgrade your plan to answer
            your customers here.
          </Text>
          <Pressable
            onPress={() => router.push("/subscription")}
            style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>View plans</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={() => void load()}
          tintColor={MavoraColors.primary}
        />
      }>
      <Text style={styles.eyebrow}>SELLER WORKSPACE</Text>
      <Text style={styles.title}>Messages</Text>
      <Text style={styles.intro}>
        Customers who wrote to your shop. Open a chat to answer.
      </Text>

      {businesses.length > 1 ? (
        <View style={styles.chipRow}>
          {businesses.map((business) => (
            <Pressable
              key={business.id}
              onPress={() => setBusinessId(business.id)}
              style={[
                styles.chip,
                businessId === business.id && styles.chipActive,
              ]}>
              <Text
                style={[
                  styles.chipText,
                  businessId === business.id && styles.chipTextActive,
                ]}>
                {business.name}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => void load()}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {!businessId ? (
        <View style={styles.emptyState}>
          <Ionicons
            name="storefront-outline"
            size={34}
            color={MavoraColors.secondary}
          />
          <Text style={styles.emptyTitle}>No business yet</Text>
          <Text style={styles.secondaryText}>
            Create a business to receive customer messages.
          </Text>
        </View>
      ) : isLoading && conversations.length === 0 ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.primary} />
          <Text style={styles.secondaryText}>Loading messages…</Text>
        </View>
      ) : conversations.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons
            name="chatbubbles-outline"
            size={34}
            color={MavoraColors.secondary}
          />
          <Text style={styles.emptyTitle}>No messages yet</Text>
          <Text style={styles.secondaryText}>
            Customer chats appear here as soon as someone writes to your shop.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {conversations.map((conversation) => (
            <ConversationRow
              conversationId={conversation.id}
              key={conversation.id}
              title={conversation.title}
              preview={conversation.lastMessage}
              previewIsMine={conversation.lastMessageIsMine}
              time={conversation.lastMessageAt}
              unreadCount={conversation.unreadCount}
              icon="person-outline"
              onPress={() =>
                router.push({
                  pathname: "/seller-messages/[conversationId]",
                  params: { conversationId: conversation.id },
                })
              }
              showActions={true}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 112,
    backgroundColor: "#FAF8F5",
  },
  eyebrow: {
    color: MavoraColors.secondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  title: {
    marginTop: 4,
    color: MavoraColors.textPrimary,
    fontSize: 28,
    fontWeight: "800",
  },
  intro: {
    marginTop: 6,
    marginBottom: 14,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 },
  chip: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  chipActive: { backgroundColor: "#E7F4EA", borderColor: "#BFE0CE" },
  chipText: {
    color: MavoraColors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },
  chipTextActive: { color: MavoraColors.secondary, fontWeight: "700" },
  list: { gap: 10, marginTop: 4 },
  secondaryText: {
    marginTop: 3,
    color: MavoraColors.textSecondary,
    fontSize: 11,
    lineHeight: 16,
  },
  emptyState: {
    minHeight: 230,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  emptyTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 17,
    fontWeight: "800",
  },
  lockedCard: {
    alignItems: "center",
    gap: 10,
    padding: 22,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  lockedTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 16,
    fontWeight: "800",
  },
  primaryButton: {
    marginTop: 4,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 11,
    backgroundColor: MavoraColors.secondary,
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 12,
    padding: 11,
    borderRadius: 10,
    backgroundColor: "#FFF1EF",
  },
  errorText: { flex: 1, color: MavoraColors.danger, fontSize: 12 },
  retryText: {
    color: MavoraColors.primaryDark,
    fontSize: 12,
    fontWeight: "700",
  },
});
