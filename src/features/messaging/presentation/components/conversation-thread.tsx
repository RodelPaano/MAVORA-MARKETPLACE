import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentRef } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import "@/constants/theme";
import {
  fetchConversationMessages,
  markConversationArchive,
  markConversationDelete,
  markConversationRead,
  sendConversationMessage,
  toggleMessageDelete,
  type ConversationMessage,
} from "@/features/messaging/presentation/controllers/messages.controller";
import { realtimeMessagingService } from "@/core/services/realtime-messaging-service";
import { useUnreadBadges } from "@/features/shared/presentation/unread-badges";

const formatTime = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

type ConversationThreadProps = {
  conversationId: string;
  viewerId: string;
  titleSource?: "customer" | "seller";
  subtitle?: string;
  onBack(): void;
};

export function ConversationThread({
  conversationId,
  viewerId,
  titleSource,
  subtitle,
  onBack,
}: ConversationThreadProps) {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [messageMenuId, setMessageMenuId] = useState<string | null>(null);
  const [isUpdatingMessage, setIsUpdatingMessage] = useState(false);

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const unsubscribeRef = useRef<() => void>(() => {});
  const { clearMessages, refreshMessages } = useUnreadBadges();

  /**
   * Reading the thread clears the unread counter in the database, so the
   * navbar badge stays gone after the user leaves this screen.
   */
  const markThreadRead = useCallback(async () => {
    try {
      await markConversationRead(conversationId);
      clearMessages();
      void refreshMessages();
    } catch {
      // A failed read receipt must not block the chat.
    }
  }, [clearMessages, conversationId, refreshMessages]);

  // Opening the thread counts as reading it.
  useFocusEffect(
    useCallback(() => {
      void markThreadRead();
    }, [markThreadRead]),
  );

  const load = useCallback(async () => {
    try {
      setError(null);
      const result = await fetchConversationMessages(conversationId);
      setMessages(result);
    } catch {
      setError("Unable to load messages.");
    } finally {
      setIsLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    let isActive = true;

    const loadInitialMessages = async () => {
      setIsLoading(true);

      try {
        const result = await fetchConversationMessages(conversationId);

        if (isActive) {
          setMessages(result);
          setError(null);
          void markThreadRead();
        }
      } catch {
        if (isActive) {
          setError("Unable to load messages.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void loadInitialMessages();

    return () => {
      isActive = false;
    };
  }, [conversationId, markThreadRead]);

  useEffect(() => {
    unsubscribeRef.current = realtimeMessagingService.subscribeToConversation(
      conversationId,
      () => {
        void load();
        void markThreadRead();
      },
    );

    return () => {
      unsubscribeRef.current();
      unsubscribeRef.current = () => {};
    };
  }, [conversationId, load, markThreadRead]);

  const deleteMessage = async (messageId: string) => {
    if (isUpdatingMessage) return;
    setIsUpdatingMessage(true);
    setError(null);
    try {
      await toggleMessageDelete(conversationId, messageId);
      setMessageMenuId(null);
      await load();
    } catch {
      setError("Unable to delete this message. Please try again.");
    } finally {
      setIsUpdatingMessage(false);
    }
  };

  const archiveConversation = async () => {
    try {
      await markConversationArchive(conversationId);
      onBack();
    } catch {
      setError("Unable to archive this conversation.");
    }
  };

  const deleteConversation = async () => {
    try {
      await markConversationDelete(conversationId);
      onBack();
    } catch {
      setError("Unable to delete this conversation.");
    }
  };

  const confirmDeleteConversation = () => {
    const message = "This will remove this conversation from your inbox.";
    if (Platform.OS === "web" && typeof globalThis.confirm === "function") {
      if (globalThis.confirm(message)) void deleteConversation();
      return;
    }
    Alert.alert(
      "Delete conversation",
      message,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => void deleteConversation(),
        },
      ],
      { cancelable: true },
    );
  };

  const send = async () => {
    const messageContent = draft.trim();

    if (!messageContent || isSending) {
      return;
    }

    setIsSending(true);
    setError(null);

    try {
      await sendConversationMessage(conversationId, viewerId, messageContent);

      setDraft("");
      await load();
      void markThreadRead();

      requestAnimationFrame(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      });
    } catch {
      setError("Unable to send message. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  const renderMessage = (message: ConversationMessage) => {
    const isOwnMessage = message.senderId === viewerId;
    const isDeleted = message.status === "deleted";
    const menuOpen = messageMenuId === message.id;

    return (
      <View
        key={message.id}
        style={[
          styles.bubbleRow,
          isOwnMessage ? styles.ownBubbleRow : styles.otherBubbleRow,
        ]}>
        <View style={styles.bubbleColumn}>
          <Pressable
            delayLongPress={350}
            onLongPress={() => {
              if (isOwnMessage && !isDeleted) {
                setMessageMenuId(message.id);
              }
            }}
            style={[
              styles.bubble,
              isOwnMessage ? styles.ownBubble : styles.otherBubble,
            ]}>
            <Text
              style={[
                styles.bubbleText,
                isDeleted
                  ? styles.deletedBubbleText
                  : isOwnMessage
                    ? styles.ownBubbleText
                    : styles.otherBubbleText,
              ]}>
              {isDeleted ? "This message was deleted." : message.content}
            </Text>

            {!isDeleted ? (
              <View style={styles.bubbleFooter}>
                <Text
                  style={[
                    styles.bubbleTime,
                    isOwnMessage ? styles.ownBubbleTime : styles.otherBubbleTime,
                  ]}>
                  {formatTime(message.createdAt)}
                </Text>

                {isOwnMessage ? (
                  <Text
                    accessibilityLabel={message.status === "read" ? "Seen" : "Sent"}
                    style={[
                      styles.messageStatus,
                      message.status === "read"
                        ? styles.seenStatus
                        : styles.sentStatus,
                    ]}>
                    {message.status === "read" ? "Seen" : "Sent"}
                  </Text>
                ) : null}

                {isOwnMessage ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Message actions"
                    hitSlop={8}
                    onPress={() =>
                      setMessageMenuId((current) => (current === message.id ? null : message.id))
                    }
                    style={styles.messageMenuButton}>
                    <Ionicons
                      name="ellipsis-horizontal"
                      size={13}
                      color={isOwnMessage ? "#FFFFFF" : "#252525"}
                    />
                  </Pressable>
                ) : null}
              </View>
            ) : null}
          </Pressable>

          {menuOpen && isOwnMessage && !isDeleted ? (
            <View style={styles.messageActions}>
              <Pressable
                accessibilityRole="button"
                disabled={isUpdatingMessage}
                onPress={() => void deleteMessage(message.id)}
                style={styles.messageActionDelete}>
                <Ionicons name="trash-outline" size={13} color="#D1453B" />
                <Text style={styles.messageActionDeleteText}>Delete message</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => setMessageMenuId(null)}
                style={styles.messageActionCancel}>
                <Text style={styles.messageActionCancelText}>Cancel</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          hitSlop={10}
          style={styles.backButton}>
          <Ionicons name="arrow-back" size={20} color="#292929" />
        </Pressable>

        <View style={styles.headerCopy}>
          <Text style={styles.headerTitle}>Conversation</Text>
          <Text style={styles.headerSubtitle}>
            {subtitle ??
              (titleSource === "customer"
                ? "Customer chat"
                : titleSource === "seller"
                  ? "Seller chat"
                  : "Conversation")}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Archive conversation"
          hitSlop={10}
          onPress={() => void archiveConversation()}
          style={styles.headerAction}>
          <Ionicons name="archive-outline" size={19} color="#252525" />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Delete conversation"
          hitSlop={10}
          onPress={confirmDeleteConversation}
          style={styles.headerAction}>
          <Ionicons name="trash-outline" size={19} color="#D1453B" />
        </Pressable>
      </View>

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {isLoading && messages.length === 0 ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#008F83" />
          <Text style={styles.smallText}>Loading messages...</Text>
        </View>
      ) : (
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.thread}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => {
            scrollRef.current?.scrollToEnd({ animated: true });
          }}>
          {messages.length === 0 ? (
            <Text style={styles.emptyText}>
              No messages yet. Start the conversation.
            </Text>
          ) : (
            messages.map(renderMessage)
          )}
        </ScrollView>
      )}

      <View style={styles.composer}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Write a message..."
          placeholderTextColor="#8A817A"
          multiline
          maxLength={1000}
          editable={!isSending}
          style={styles.input}
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send message"
          accessibilityState={{ disabled: !draft.trim() || isSending }}
          disabled={!draft.trim() || isSending}
          onPress={send}
          style={[
            styles.sendButton,
            (!draft.trim() || isSending) && styles.sendButtonDisabled,
          ]}>
          {isSending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Ionicons name="send" size={17} color="#FFFFFF" />
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#F5F7F8",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E7EAEC",
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: "#F3F5F5",
  },
  headerCopy: {
    flex: 1,
  },
  headerAction: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: "#F3F5F5",
  },
  headerTitle: {
    color: "#252525",
    fontSize: 15,
    fontWeight: "700",
  },
  headerSubtitle: {
    marginTop: 2,
    color: "#7B8588",
    fontSize: 11,
  },
  thread: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    padding: 16,
    paddingBottom: 24,
    gap: 10,
  },
  bubbleRow: {
    width: "100%",
    flexDirection: "row",
  },
  ownBubbleRow: {
    justifyContent: "flex-end",
  },
  otherBubbleRow: {
    justifyContent: "flex-start",
  },
  bubbleColumn: {
    maxWidth: "82%",
    minWidth: 76,
    gap: 5,
  },
  bubble: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 16,
  },
  ownBubble: {
    backgroundColor: "#087F73",
    borderBottomRightRadius: 5,
  },
  otherBubble: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E7EAEC",
    borderBottomLeftRadius: 5,
  },
  bubbleText: {
    fontSize: 13,
    lineHeight: 19,
  },
  deletedBubbleText: {
    color: "#7B8588",
    fontStyle: "italic",
  },
  messageMenuButton: {
    padding: 2,
  },
  messageActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  messageActionDelete: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: "#FFF1EF",
  },
  messageActionDeleteText: {
    color: "#D1453B",
    fontSize: 11,
    fontWeight: "700",
  },
  messageActionCancel: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: "#F3F5F5",
  },
  messageActionCancelText: {
    color: "#7B8588",
    fontSize: 11,
    fontWeight: "700",
  },
  ownBubbleText: {
    color: "#FFFFFF",
  },
  otherBubbleText: {
    color: "#252525",
  },
  bubbleFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 7,
    marginTop: 5,
  },
  bubbleTime: {
    fontSize: 9,
  },
  ownBubbleTime: {
    color: "rgba(255,255,255,0.72)",
  },
  otherBubbleTime: {
    color: "#879094",
  },
  messageStatus: {
    fontSize: 9,
    fontWeight: "600",
  },
  sentStatus: {
    color: "rgba(255,255,255,0.78)",
  },
  seenStatus: {
    color: "#B8F4EA",
  },
  emptyText: {
    marginTop: 24,
    color: "#7B8588",
    fontSize: 12,
    textAlign: "center",
  },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    padding: 12,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E7EAEC",
  },
  input: {
    flex: 1,
    minHeight: 42,
    maxHeight: 120,
    paddingHorizontal: 13,
    paddingTop: 11,
    paddingBottom: 11,
    borderWidth: 1,
    borderColor: "#D8DEDF",
    borderRadius: 14,
    backgroundColor: "#F8FAFA",
    color: "#252525",
    fontSize: 13,
  },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#087F73",
  },
  sendButtonDisabled: {
    opacity: 0.55,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  smallText: {
    color: "#7B8588",
    fontSize: 12,
  },
  errorCard: {
    margin: 12,
    padding: 10,
    borderRadius: 12,
    backgroundColor: "#FFF1EF",
    borderWidth: 1,
    borderColor: "#F3C9C4",
  },
  errorText: {
    color: "#8B3029",
    fontSize: 12,
  },
});
