import { Ionicons } from "@expo/vector-icons";
import { Link, useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Alert,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import {
  fetchCustomerConversations,
  markConversationArchive,
  markConversationDelete,
  type ConversationSummary,
} from "@/features/messaging/presentation/controllers/messages.controller";
import { ConversationRow } from "@/features/messaging/presentation/components/conversation-row";

export default function MessagesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(user?.id));
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user?.id) {
      setConversations([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      setConversations(await fetchCustomerConversations(user.id));
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to load your messages.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  // Reload when returning from a conversation, so the row badge and preview
  // reflect the just-read state instead of staying stale.
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const handleArchive = async (conversationId: string) => {
    try {
      await markConversationArchive(conversationId);
      void load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to archive this conversation.",
      );
    }
  };

  const handleDelete = async (conversationId: string) => {
    try {
      await markConversationDelete(conversationId);
      void load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to delete this conversation.",
      );
    }
  };

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => void load()}
            tintColor={MavoraColors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace("/market");
          }}
          style={styles.backLink}
        >
          <Ionicons name="arrow-back" size={17} color={MavoraColors.textSecondary} />
          <Text style={styles.backLinkText}>Back</Text>
        </Pressable>

        <Text style={styles.eyebrow}>TALK TO SELLERS</Text>
        <Text style={styles.title}>Messages</Text>
        <Text style={styles.intro}>
          Ask a seller about a product or follow up on an order.
        </Text>

        {error ? (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={20} color={MavoraColors.danger} />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => void load()} style={styles.retryButton}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : null}

        {isLoading && conversations.length === 0 ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={MavoraColors.primary} />
            <Text style={styles.loadingText}>Loading your messages…</Text>
          </View>
        ) : conversations.length === 0 && !error ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="chatbubbles-outline" size={32} color={MavoraColors.primary} />
            </View>
            <Text style={styles.emptyTitle}>No conversations yet</Text>
            <Text style={styles.emptyCopy}>
              Open a product and tap "Message seller" to start a chat.
            </Text>
            <Link href="/market" asChild>
              <Pressable style={styles.browseButton}>
                <Text style={styles.browseButtonText}>Explore the marketplace</Text>
              </Pressable>
            </Link>
          </View>
        ) : (
          <View style={styles.list}>
            {conversations.map((conversation) => (
              <ConversationRow
                conversationId={conversation.id}
                key={conversation.id}
                title={conversation.title}
                preview={conversation.lastMessage ?? "Say hello to the seller."}
                previewIsMine={conversation.lastMessageIsMine}
                time={conversation.lastMessageAt}
                unreadCount={conversation.unreadCount}
                icon="storefront-outline"
                onPress={() => router.push(`/messages/${conversation.id}`)}
                showActions={true}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FAF8F5" },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    alignSelf: "flex-start",
    paddingVertical: 6,
    marginBottom: 16,
  },
  backLinkText: { color: MavoraColors.textSecondary, fontSize: 13, fontWeight: "600" },
  eyebrow: { color: MavoraColors.secondary, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: {
    marginTop: 3,
    color: MavoraColors.textPrimary,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.7,
  },
  intro: { marginTop: 6, marginBottom: 16, color: MavoraColors.textSecondary, fontSize: 13 },
  list: { gap: 10, marginTop: 6 },
  loading: { minHeight: 220, alignItems: "center", justifyContent: "center", gap: 10 },
  loadingText: { color: MavoraColors.textSecondary, fontSize: 13 },
  emptyState: {
    minHeight: 260,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FCE9E0",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    marginTop: 14,
    color: MavoraColors.textPrimary,
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },
  emptyCopy: {
    maxWidth: 290,
    marginTop: 6,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },
  browseButton: {
    minHeight: 42,
    marginTop: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: MavoraColors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  browseButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "700" },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#FFF1EF",
    borderWidth: 1,
    borderColor: "#F3C9C4",
  },
  errorText: { flex: 1, color: "#8B3029", fontSize: 12 },
  retryButton: { padding: 4 },
  retryText: { color: MavoraColors.primaryDark, fontSize: 12, fontWeight: "700" },
});