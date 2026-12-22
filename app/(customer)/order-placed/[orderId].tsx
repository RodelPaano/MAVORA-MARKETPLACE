import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { MavoraMascot } from "@/components/brand/mavora-mascot";
import { MavoraColors } from "@/constants/theme";
import { orderStatusLabel } from "@/core/constants/status";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import { OrderDoneCheck } from "@/features/shared/presentation/components/order-done-check";
import {
  fetchCustomerOrder,
  type CustomerOrderDetail,
} from "@/features/orders/presentation/controllers/customer-orders.controller";

const statusRank: Record<string, number> = {
  pending: 0,
  confirmed: 1,
  preparing: 2,
  ready_for_pickup: 3,
  out_for_delivery: 3,
  picked_up: 4,
  delivered: 4,
  completed: 4,
};

const statusPillStyle = (status: string) => {
  switch (status) {
    case "cancelled":
      return { backgroundColor: "#F2EFED", color: MavoraColors.textSecondary };
    case "delivered":
    case "picked_up":
    case "completed":
      return { backgroundColor: "#E7F4EA", color: MavoraColors.secondary };
    default:
      return { backgroundColor: "#FCE9E0", color: MavoraColors.primaryDark };
  }
};

export default function OrderPlacedScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams<{ orderId: string }>();
  const orderId = Array.isArray(params.orderId) ? params.orderId[0] : params.orderId;
  const [order, setOrder] = useState<CustomerOrderDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const userId = user?.id;

  const load = useCallback(async () => {
    if (!userId || !orderId) {
      setIsLoading(false);
      return;
    }
    try {
      const next = await fetchCustomerOrder(userId, orderId);
      setOrder(next);
    } catch {
      // The order placed screen still works without the summary details.
    } finally {
      setIsLoading(false);
    }
  }, [orderId, userId]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  const fullName = String(
    user?.user_metadata?.full_name ?? user?.user_metadata?.name ?? "",
  ).trim();
  const firstName = fullName ? fullName.split(/\s+/)[0] : "";

  const orderNumber = order
    ? String(order.order_number || order.id.slice(0, 8)).padStart(4, "0")
    : typeof orderId === "string"
      ? orderId.slice(0, 4).toUpperCase()
      : "----";
  const status = order?.status ?? "pending";
  const pill = statusPillStyle(status);
  const rank = statusRank[status] ?? 0;
  const isDelivery = order?.fulfillment_type === "delivery";
  const businessName = order?.businesses?.business_name ?? "the seller";
  const branchName = order?.branches?.branch_name ?? "";
  const storeName = businessName;

  const steps = [
    {
      icon: "checkmark-done-outline" as const,
      title: "Seller confirms your order",
      caption: "Usually within 2 minutes",
      active: true,
    },
    {
      icon: "cube-outline" as const,
      title: "They prepare your items",
      caption: "Estimated 20–30 minutes",
      active: rank >= 1,
    },
    {
      icon: isDelivery
        ? ("bicycle-outline" as const)
        : ("bag-handle-outline" as const),
      title: isDelivery ? "Receive your order" : "Pick up & pay / show receipt",
      caption: "We will notify you",
      active: rank >= 3,
    },
  ];

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.pageContent}
      showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        {/* Success hero */}
        <View style={styles.hero}>
          <View style={styles.heroBadge}>
            <MavoraMascot size={58} />
            <View style={styles.checkBadge}>
              <Ionicons name="checkmark" size={15} color="#FFFFFF" />
            </View>
          </View>
          <Text style={styles.eyebrow}>ORDER CONFIRMED</Text>
          <Text style={styles.heading}>Order placed!</Text>
          <Text style={styles.subheading}>
            Salamat{firstName ? `, ${firstName}` : ""}! Your order is confirmed.{"\n"}
            The seller will start preparing it soon.
          </Text>
        </View>

        {/* Order summary card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View style={styles.summaryLeft}>
              <Text style={styles.orderNumberLabel}>ORDER NUMBER</Text>
              <Text style={styles.orderNumber}>#MV-{orderNumber}</Text>
            </View>
            <View style={[styles.statusPill, { backgroundColor: pill.backgroundColor }]}>
              <OrderDoneCheck status={status} size={13} />
              <Text style={[styles.statusPillText, { color: pill.color }]}>
                {orderStatusLabel(status)}
              </Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.storeRow}>
            <View style={styles.storeIcon}>
              <Ionicons
                name="storefront-outline"
                size={18}
                color={MavoraColors.secondary}
              />
            </View>
            <View style={styles.storeCopy}>
              <Text style={styles.storeName} numberOfLines={1}>
                {storeName}
              </Text>
              <Text style={styles.storeMeta} numberOfLines={1}>
                {isDelivery ? "Delivery" : "Pickup"}
                {branchName ? ` · ${branchName}` : ""}
              </Text>
            </View>
          </View>
        </View>

        {/* Next steps card */}
        <View style={styles.stepsCard}>
          <Text style={styles.stepsTitle}>What happens next</Text>
          {steps.map((step, index) => (
            <View key={step.title} style={styles.stepRow}>
              <View
                style={[
                  styles.stepCircle,
                  step.active ? styles.stepCircleActive : styles.stepCircleIdle,
                ]}>
                <Ionicons
                  name={step.icon}
                  size={15}
                  color={step.active ? "#FFFFFF" : MavoraColors.textSecondary}
                />
              </View>
              <View style={styles.stepCopy}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepCaption}>{step.caption}</Text>
              </View>
              <Text style={styles.stepNumber}>{index + 1}</Text>
            </View>
          ))}
        </View>

        {/* Primary action */}
        <Pressable
          accessibilityRole="button"
          disabled={!orderId}
          onPress={() => {
            if (!orderId) return;
            router.replace(`/order/${orderId}`);
          }}
          style={({ pressed }) => [styles.trackButton, pressed && styles.buttonPressed]}>
          <Text style={styles.trackButtonText}>Track my order</Text>
          <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
        </Pressable>

        {/* Message seller */}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/messages")}
          style={({ pressed }) => [styles.messageRow, pressed && styles.buttonPressed]}>
          <View style={styles.messageIcon}>
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={19}
              color={MavoraColors.secondary}
            />
          </View>
          <View style={styles.messageCopy}>
            <Text style={styles.messageTitle}>Message the seller</Text>
            <Text style={styles.messageCaption}>Ask about your order anytime</Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={MavoraColors.textSecondary}
          />
        </Pressable>

        {isLoading && !order ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={MavoraColors.primary} />
            <Text style={styles.loadingText}>Loading order details…</Text>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FAF8F5" },
  pageContent: { paddingBottom: 36 },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 28,
    gap: 14,
  },
  hero: {
    alignItems: "center",
    paddingTop: 8,
    paddingBottom: 10,
  },
  heroBadge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF3EA",
    borderWidth: 1,
    borderColor: "#F5D9C8",
  },
  checkBadge: {
    position: "absolute",
    right: 2,
    bottom: 2,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MavoraColors.secondary,
    borderWidth: 3,
    borderColor: "#FAF8F5",
  },
  eyebrow: {
    marginTop: 16,
    color: MavoraColors.primary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.3,
  },
  heading: {
    marginTop: 4,
    color: MavoraColors.textPrimary,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.6,
    textAlign: "center",
  },
  subheading: {
    marginTop: 7,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },
  summaryCard: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    boxShadow: "0px 3px 12px rgba(35, 32, 29, 0.05)",
  },
  summaryTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  summaryLeft: { flexShrink: 1 },
  orderNumberLabel: {
    color: MavoraColors.textSecondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
  orderNumber: {
    marginTop: 4,
    color: MavoraColors.textPrimary,
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  statusPillText: { fontSize: 11, fontWeight: "800" },
  divider: {
    height: 1,
    marginVertical: 13,
    backgroundColor: "#F0ECE8",
  },
  storeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  storeIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E7F4EA",
  },
  storeCopy: { flex: 1 },
  storeName: {
    color: MavoraColors.textPrimary,
    fontSize: 14,
    fontWeight: "800",
  },
  storeMeta: {
    marginTop: 2,
    color: MavoraColors.textSecondary,
    fontSize: 12,
  },
  stepsCard: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    gap: 14,
    boxShadow: "0px 3px 12px rgba(35, 32, 29, 0.05)",
  },
  stepsTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 15,
    fontWeight: "800",
  },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  stepCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  stepCircleActive: { backgroundColor: MavoraColors.primary },
  stepCircleIdle: { backgroundColor: "#F3EFEA" },
  stepCopy: { flex: 1 },
  stepTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  stepCaption: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 11 },
  stepNumber: {
    color: "#C9C1B8",
    fontSize: 12,
    fontWeight: "800",
  },
  trackButton: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 16,
    backgroundColor: MavoraColors.primary,
    boxShadow: "0px 6px 16px rgba(232, 98, 44, 0.28)",
  },
  trackButtonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  buttonPressed: { opacity: 0.85 },
  messageRow: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  messageIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E7F4EA",
  },
  messageCopy: { flex: 1 },
  messageTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  messageCaption: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 11 },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 8,
  },
  loadingText: { color: MavoraColors.textSecondary, fontSize: 12 },
});
