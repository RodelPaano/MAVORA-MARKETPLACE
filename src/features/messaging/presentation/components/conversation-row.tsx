import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { MavoraColors } from "@/constants/theme";
import {
  markConversationArchive,
  markConversationDelete,
} from "@/features/messaging/presentation/controllers/messages.controller";

function formatConversationTime(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

type ConversationRowProps = {
  conversationId: string;
  title: string;
  preview: string | null;
  previewIsMine?: boolean;
  time: string | null;
  unreadCount: number;
  icon: "storefront-outline" | "person-outline";
  onPress(): void;
  /** Show archive/delete buttons for the signed-in viewer. */
  showActions?: boolean;
  /** Called after the archive or delete action succeeds. */
  onChanged?: () => void;
};

/** One inbox row, shared by the customer and the seller message lists. */
export function ConversationRow({
  conversationId,
  title,
  preview,
  previewIsMine = false,
  time,
  unreadCount,
  icon,
  onPress,
  showActions = false,
  onChanged,
}: ConversationRowProps) {
  const [isBusy, setIsBusy] = useState(false);

  const handleArchivePress = async () => {
    if (isBusy) return;
    setIsBusy(true);
    try {
      await markConversationArchive(conversationId);
      onChanged?.();
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "Unable to archive this conversation.";
      Alert.alert("Archive failed", message);
    } finally {
      setIsBusy(false);
    }
  };

  const runDelete = async () => {
    if (isBusy) return;
    setIsBusy(true);
    try {
      await markConversationDelete(conversationId);
      onChanged?.();
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "Unable to delete this conversation.";
      Alert.alert("Delete failed", message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeletePress = () => {
    if (isBusy) return;
    const message = "This will remove this conversation from your inbox.";
    if (Platform.OS === "web" && typeof globalThis.confirm === "function") {
      if (globalThis.confirm(message)) void runDelete();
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
          onPress: () => void runDelete(),
        },
      ],
      { cancelable: true },
    );
  };

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}>
        <View style={styles.iconBadge}>
          <Ionicons name={icon} size={18} color={MavoraColors.secondary} />
        </View>
        <View style={styles.copy}>
          <View style={styles.titleRow}>
            <Text numberOfLines={1} style={styles.title}>
              {title}
            </Text>
            <Text style={styles.time}>{formatConversationTime(time)}</Text>
          </View>
          <Text
            numberOfLines={1}
            style={[styles.preview, unreadCount > 0 && styles.previewUnread]}>
            {previewIsMine && preview ? "You: " : ""}
            {preview ?? "No message yet."}
          </Text>
        </View>
        {unreadCount > 0 ? (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
          </View>
        ) : null}
      </Pressable>

      {showActions ? (
        <View style={styles.actionMenu}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Archive conversation with ${title}`}
            disabled={isBusy}
            hitSlop={8}
            onPress={() => void handleArchivePress()}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
            <Ionicons name="archive-outline" size={17} color={MavoraColors.primary} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Delete conversation with ${title}`}
            disabled={isBusy}
            hitSlop={8}
            onPress={handleDeletePress}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
            <Ionicons name="trash-outline" size={17} color={MavoraColors.danger} />
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 70,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  main: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 13,
    paddingRight: 8,
  },
  pressed: { opacity: 0.75 },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#E7F4EA",
    alignItems: "center",
    justifyContent: "center",
  },
  copy: { flex: 1, minWidth: 0 },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  title: { flex: 1, color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  time: { color: "#9A938C", fontSize: 10 },
  preview: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 12 },
  previewUnread: { color: MavoraColors.textPrimary, fontWeight: "600" },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: MavoraColors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  unreadBadgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  actionMenu: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingRight: 8,
  },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});
