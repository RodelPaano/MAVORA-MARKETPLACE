import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { MavoraColors } from "@/constants/theme";

/**
 * Shown in the seller workspace when the trial or paid plan has ended.
 * Nothing in the workspace works until a plan is active again.
 */
export function PlanLockedScreen() {
  const router = useRouter();

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.card}>
        <View style={styles.iconWrap}>
          <Ionicons name="lock-closed" size={26} color="#8C5D00" />
        </View>
        <Text style={styles.title}>Your plan has ended</Text>
        <Text style={styles.body}>
          The free trial is used up. Choose a plan and send the payment to open your shop
          again. You can add products, take orders and record expenses after an admin
          approves the payment.
        </Text>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace("/(seller)/renew")}
          style={styles.primaryButton}>
          <Ionicons name="card-outline" size={17} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>Choose a plan</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace("/(seller)/subscription")}
          style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>View subscription</Text>
        </Pressable>
      </View>

      <View style={styles.list}>
        <Text style={styles.listTitle}>Locked until you renew</Text>
        {[
          "Add or edit products and branches",
          "Update inventory and stock",
          "Accept and update online orders",
          "Record expenses and sales",
        ].map((item) => (
          <View key={item} style={styles.listRow}>
            <Ionicons name="close-circle-outline" size={15} color={MavoraColors.danger} />
            <Text style={styles.listText}>{item}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 112,
    backgroundColor: "#FAF8F5",
  },
  card: {
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  iconWrap: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 15,
    backgroundColor: "#FFF4D9",
  },
  title: { marginTop: 14, color: MavoraColors.textPrimary, fontSize: 22, fontWeight: "800" },
  body: {
    marginTop: 8,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  primaryButton: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 18,
    borderRadius: 12,
    backgroundColor: MavoraColors.secondary,
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  secondaryButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  secondaryButtonText: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "700" },
  list: {
    marginTop: 14,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
    gap: 8,
  },
  listTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  listRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  listText: { flex: 1, color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17 },
});
