import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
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
  fetchSellerInventory,
  summarizeInventoryValuation,
  type InventoryRow,
} from "@/features/seller/presentation/controllers/seller.controller";
import { useSellerWorkspace } from "@/features/seller/presentation/layouts/seller-workspace-layout";

const formatPrice = (value: number) =>
  value.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

export default function SellerInventoryScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const workspace = useSellerWorkspace();
  const [rows, setRows] = useState<InventoryRow[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(user?.id));
  const [error, setError] = useState<string | null>(null);
  const [lowOnly, setLowOnly] = useState(false);

  const userId = user?.id;

  const load = useCallback(async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      setRows(await fetchSellerInventory(userId));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load your stock.");
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  const visibleRows = useMemo(
    () => (lowOnly ? rows.filter((row) => row.stock <= row.minimumStock) : rows),
    [lowOnly, rows],
  );
  const lowCount = rows.filter((row) => row.stock <= row.minimumStock).length;
  const valuation = useMemo(() => summarizeInventoryValuation(rows), [rows]);
  const showBranchCost = workspace.features.has("advanced_analytics");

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
      <Text style={styles.title}>Inventory</Text>
      <Text style={styles.intro}>
        Stock for every branch product. Change prices and stock in the product editor.
      </Text>

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => void load()}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.valuationCard}>
        <Text style={styles.valuationEyebrow}>TOTAL COST OF ALL PRODUCTS</Text>
        <Text style={styles.valuationValue}>{formatPrice(valuation.totalCost)}</Text>
        <Text style={styles.valuationHint}>
          {valuation.totalUnits.toLocaleString("en-PH")} units in stock · retail value{" "}
          {formatPrice(valuation.totalRetail)}
        </Text>
        <View style={styles.valuationRow}>
          <Text style={styles.valuationRowLabel}>Profit if all stock sells</Text>
          <Text style={styles.valuationRowValue}>{formatPrice(valuation.potentialProfit)}</Text>
        </View>
        {showBranchCost
          ? valuation.branches.map((branch) => (
              <View key={branch.branchName} style={styles.valuationRow}>
                <Text numberOfLines={1} style={styles.valuationRowLabel}>
                  {branch.branchName}
                </Text>
                <Text style={styles.valuationRowValue}>{formatPrice(branch.cost)}</Text>
              </View>
            ))
          : null}
        {!showBranchCost && valuation.branches.length > 1 ? (
          <Text style={styles.valuationHint}>
            Per-branch cost is part of the advanced analytics plan feature.
          </Text>
        ) : null}
      </View>

      <View style={styles.filterRow}>
        <Pressable
          onPress={() => setLowOnly(false)}
          style={[styles.filterChip, !lowOnly && styles.filterChipActive]}>
          <Text style={[styles.filterText, !lowOnly && styles.filterTextActive]}>
            All items ({rows.length})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setLowOnly(true)}
          style={[styles.filterChip, lowOnly && styles.filterChipActive]}>
          <Text style={[styles.filterText, lowOnly && styles.filterTextActive]}>
            Low stock ({lowCount})
          </Text>
        </Pressable>
      </View>

      {isLoading && rows.length === 0 ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.primary} />
          <Text style={styles.secondaryText}>Loading stock…</Text>
        </View>
      ) : visibleRows.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="cube-outline" size={34} color={MavoraColors.primary} />
          <Text style={styles.emptyTitle}>
            {lowOnly ? "No low-stock items" : "No products yet"}
          </Text>
          <Text style={styles.secondaryText}>
            {lowOnly
              ? "Every product has more stock than its minimum level."
              : "Create a product to start tracking stock."}
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {visibleRows.map((row) => {
            const isLow = row.stock <= row.minimumStock;
            return (
              <Pressable
                key={row.branchProductId}
                onPress={() => router.push(`/seller-product/${row.productId}/edit`)}
                style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
                <View style={styles.cardTop}>
                  <View style={styles.cardCopy}>
                    <Text numberOfLines={1} style={styles.productName}>
                      {row.productName}
                    </Text>
                    <Text style={styles.secondaryText}>{row.branchName}</Text>
                  </View>
                  <View style={[styles.stockPill, isLow ? styles.stockLow : styles.stockOk]}>
                    <Text style={[styles.stockText, isLow && styles.stockTextLow]}>
                      {row.stock} in stock
                    </Text>
                  </View>
                </View>
                <View style={styles.metaRow}>
                  <Text style={styles.metaText}>Price {formatPrice(row.sellingPrice)}</Text>
                  <Text style={styles.metaText}>Cost {formatPrice(row.costPrice)}</Text>
                  <Text style={styles.metaText}>Min {row.minimumStock}</Text>
                </View>
                {isLow ? (
                  <Text style={styles.lowHint}>
                    At or below the minimum level. Restock this item soon.
                  </Text>
                ) : null}
                {!row.isAvailable ? (
                  <Text style={styles.lowHint}>Hidden from customers right now.</Text>
                ) : null}
              </Pressable>
            );
          })}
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
  eyebrow: { color: MavoraColors.secondary, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 4, color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  intro: {
    marginTop: 6,
    marginBottom: 16,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  valuationCard: {
    gap: 4,
    marginBottom: 14,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#153B32",
  },
  valuationEyebrow: {
    color: "#CFE3DA",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  valuationValue: { color: "#FFFFFF", fontSize: 26, fontWeight: "800" },
  valuationHint: { color: "#CFE3DA", fontSize: 11, lineHeight: 16 },
  valuationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.14)",
  },
  valuationRowLabel: { flex: 1, color: "#CFE3DA", fontSize: 11 },
  valuationRowValue: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  filterRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
  filterChip: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  filterChipActive: { backgroundColor: "#E7F4EA", borderColor: "#BFE0CE" },
  filterText: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "600" },
  filterTextActive: { color: MavoraColors.secondary, fontWeight: "700" },
  list: { gap: 10 },
  card: {
    padding: 14,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  pressed: { opacity: 0.82 },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  cardCopy: { flex: 1 },
  productName: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  secondaryText: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  stockPill: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 11 },
  stockOk: { backgroundColor: "#E7F4EA" },
  stockLow: { backgroundColor: "#FFF1EF" },
  stockText: { color: MavoraColors.secondary, fontSize: 11, fontWeight: "700" },
  stockTextLow: { color: MavoraColors.danger },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 14, marginTop: 11 },
  metaText: { color: MavoraColors.textSecondary, fontSize: 11 },
  lowHint: { marginTop: 8, color: "#8C5D00", fontSize: 11 },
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
  emptyTitle: { color: MavoraColors.textPrimary, fontSize: 17, fontWeight: "800" },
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
  retryText: { color: MavoraColors.primaryDark, fontSize: 12, fontWeight: "700" },
});
