import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View, Alert } from "react-native";

import { MavoraColors } from "@/constants/theme";
import { markConversationArchive, markConversationDelete } from "@/features/messaging/presentation/controllers/messages.controller";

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
  /** Show archive/delete buttons for conversation owner */
  showActions?: boolean;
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
}: ConversationRowProps) {
  const handleArchivePress = () => {
    markConversationArchive(conversationId)
      .then(() => {
        // Optionally refresh parent list
      })
      .catch((err) => {
        console.error("Failed to archive conversation:", err);
      });
  };

  const handleDeletePress = () => {
    Alert.alert(
      "Delete conversation",
      "This will remove this conversation from your inbox.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            markConversationDelete(conversationId)
              .then(() => {
                // Conversation deleted, parent should refetch
              })
              .catch((err) => {
                console.error("Failed to delete conversation:", err);
              });
          },
        },
      ],
      { cancelable: true }
    );
  };

  // Render archive/delete buttons when showActions is true and user is owner
  const actionButtons = showActions ? (
    <View style={styles.actionMenu}>
      <Pressable style={styles.archiveButton} onPress={handleArchivePress}>
        <Ionicons name="archive-outline" size={16} color={MavoraColors.primary} />
        {unreadCount > 0 ? "Archive" : ""}
      </Pressable>
      <Pressable style={styles.deleteButton} onPress={handleDeletePress}>
        <Ionicons name="trash-outline" size={16} color={MavoraColors.danger} />
        Delete
      </Pressable>
    </View>
  ) : null;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.iconBadge}>
        <Ionicons name={icon} size={18} color={MavoraColors.secondary} />
      </View>
      <View style={styles.copy}>
        <View style={styles.titleRow}>
          <Text numberOfLines={1} style={styles.title}>
            {title}
          </Text>
          <Text style={styles.time}>
            {formatConversationTime(time)}
          </Text>
        </View>
        <Text numberOfLines={1} style={[styles.preview, unreadCount > 0 && styles.previewUnread]}>
          {previewIsMine && preview ? "You: " : ""}
          {preview ?? "No message yet."}
        </Text>
      </View>
      {unreadCount > 0 ? (
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
        </View>
      ) : null}
      {actionButtons}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 70,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 13,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  pressed: { opacity: 0.8 },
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
    gap: 8,
    marginTop: 4,
    paddingHorizontal: 4,
  },
  archiveButton: {
    padding: 4,
  },
  deleteButton: {
    padding: 4,
  },
});