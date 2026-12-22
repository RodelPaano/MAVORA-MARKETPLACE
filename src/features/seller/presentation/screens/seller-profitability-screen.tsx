import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import {
  PRODUCT_COST_CATEGORIES,
  deleteSellerProductCostItem,
  fetchSellerProductCostItems,
  fetchSellerProductProfit,
  saveSellerProductCostItem,
  summarizeSellerProductProfit,
  type ProductCostItemEntity,
  type ProductProfitEntity,
  type ProductProfitSummaryEntity,
} from "@/features/seller/presentation/controllers/seller.controller";

const formatPrice = (value: number) =>
  value.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

const dateKey = (date: Date) => {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

const RANGES = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
] as const;

const emptySummary: ProductProfitSummaryEntity = {
  unitsSold: 0,
  revenue: 0,
  cogs: 0,
  grossProfit: 0,
  productExpenses: 0,
  netProfit: 0,
  marginPercent: 0,
};

export function SellerProfitabilityScreen() {
  const { user } = useAuth();
  const userId = user?.id;
  const [rangeDays, setRangeDays] = useState(30);
  const [rows, setRows] = useState<ProductProfitEntity[]>([]);
  const [summary, setSummary] = useState<ProductProfitSummaryEntity>(emptySummary);
  const [isLoading, setIsLoading] = useState(Boolean(userId));
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [costProduct, setCostProduct] = useState<ProductProfitEntity | null>(null);
  const [costItems, setCostItems] = useState<ProductCostItemEntity[]>([]);
  const [costLoading, setCostLoading] = useState(false);
  const [costError, setCostError] = useState<string | null>(null);
  const [itemName, setItemName] = useState("");
  const [itemCategory, setItemCategory] = useState<string>("ingredient");
  const [itemQuantity, setItemQuantity] = useState("1");
  const [itemUnit, setItemUnit] = useState("pc");
  const [itemUnitCost, setItemUnitCost] = useState("");
  const [isSavingItem, setIsSavingItem] = useState(false);

  const load = useCallback(
    async (refreshing = false) => {
      if (!userId) return;
      if (refreshing) setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        const to = new Date();
        const from = new Date();
        from.setDate(from.getDate() - (rangeDays - 1));
        const nextRows = await fetchSellerProductProfit(
          userId,
          dateKey(from),
          dateKey(to),
        );
        setRows(nextRows);
        setSummary(summarizeSellerProductProfit(nextRows));
      } catch (cause) {
        setError(
          cause instanceof Error ? cause.message : "Unable to load product profit.",
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [rangeDays, userId],
  );

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const totalUnitCost = useMemo(
    () => Math.round(costItems.reduce((sum, item) => sum + item.lineTotal, 0) * 100) / 100,
    [costItems],
  );

  const loadCostItems = useCallback(
    async (productId: string) => {
      if (!userId) return;
      setCostLoading(true);
      setCostError(null);
      try {
        setCostItems(await fetchSellerProductCostItems(userId, productId));
      } catch (cause) {
        setCostItems([]);
        const message =
          cause instanceof Error ? cause.message : "Unable to load cost items.";
        setCostError(
          message.toLowerCase().includes("product_cost_items") ||
            message.toLowerCase().includes("does not exist")
            ? "Cost breakdown is not ready yet. Run SQL file 0012_age_cost_admin_and_staff.sql in Supabase."
            : message,
        );
      } finally {
        setCostLoading(false);
      }
    },
    [userId],
  );

  const openCosts = (row: ProductProfitEntity) => {
    setCostProduct(row);
    setCostItems([]);
    setCostError(null);
    setItemName("");
    setItemCategory("ingredient");
    setItemQuantity("1");
    setItemUnit("pc");
    setItemUnitCost("");
    void loadCostItems(row.productId);
  };

  const closeCosts = () => {
    if (isSavingItem) return;
    setCostProduct(null);
    setCostError(null);
  };

  const addCostItem = async () => {
    if (!costProduct || isSavingItem) return;
    if (!costProduct.businessId) {
      setCostError("This product has no business linked. Refresh and try again.");
      return;
    }
    setIsSavingItem(true);
    setCostError(null);
    try {
      await saveSellerProductCostItem({
        businessId: costProduct.businessId,
        productId: costProduct.productId,
        name: itemName,
        category: itemCategory,
        quantity: Number(itemQuantity),
        unit: itemUnit,
        unitCost: Number(itemUnitCost),
      });
      setItemName("");
      setItemQuantity("1");
      setItemUnit("pc");
      setItemUnitCost("");
      await loadCostItems(costProduct.productId);
      await load(true);
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "Unable to save this cost item.";
      setCostError(
        message.toLowerCase().includes("product_cost_items") ||
          message.toLowerCase().includes("does not exist")
          ? "Cost breakdown is not ready yet. Run SQL file 0012_age_cost_admin_and_staff.sql in Supabase."
          : message,
      );
    } finally {
      setIsSavingItem(false);
    }
  };

  const removeCostItem = async (itemId: string) => {
    if (!costProduct) return;
    setCostError(null);
    try {
      await deleteSellerProductCostItem(itemId);
      await loadCostItems(costProduct.productId);
      await load(true);
    } catch (cause) {
      setCostError(
        cause instanceof Error ? cause.message : "Unable to remove this cost item.",
      );
    }
  };

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.page}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void load(true)}
            tintColor={MavoraColors.primary}
          />
        }>
        <Text style={styles.eyebrow}>SELLER WORKSPACE</Text>
        <Text style={styles.title}>Profit per product</Text>
        <Text style={styles.intro}>
          See the revenue, cost, expenses, and profit of every product.
        </Text>

        <View style={styles.filterRow}>
          {RANGES.map((range) => (
            <Pressable
              key={range.days}
              onPress={() => setRangeDays(range.days)}
              style={[styles.chip, rangeDays === range.days && styles.chipActive]}>
              <Text
                style={[
                  styles.chipText,
                  rangeDays === range.days && styles.chipTextActive,
                ]}>
                {range.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => void load()}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.summaryCard}>
          <Text style={styles.summaryEyebrow}>NET PROFIT</Text>
          <Text style={styles.summaryValue}>{formatPrice(summary.netProfit)}</Text>
          <Text style={styles.summaryHint}>
            {summary.marginPercent.toFixed(1)}% margin · {summary.unitsSold} units sold
          </Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryRowLabel}>Revenue</Text>
            <Text style={styles.summaryRowValue}>{formatPrice(summary.revenue)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryRowLabel}>Cost of goods sold</Text>
            <Text style={styles.summaryRowValue}>{formatPrice(summary.cogs)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryRowLabel}>Gross profit</Text>
            <Text style={styles.summaryRowValue}>{formatPrice(summary.grossProfit)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryRowLabel}>Product expenses</Text>
            <Text style={styles.summaryRowValue}>
              {formatPrice(summary.productExpenses)}
            </Text>
          </View>
          <Text style={styles.summaryFootnote}>
            Business-wide expenses (no product link) are not counted here.
          </Text>
        </View>

        {isLoading && rows.length === 0 ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color={MavoraColors.primary} />
            <Text style={styles.secondaryText}>Loading product profit…</Text>
          </View>
        ) : rows.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="trending-up-outline" size={34} color={MavoraColors.primary} />
            <Text style={styles.emptyTitle}>No products yet</Text>
            <Text style={styles.secondaryText}>
              Add products and record sales to see profit per product.
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {rows.map((row) => (
              <View key={row.productId} style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={styles.productName} numberOfLines={1}>
                    {row.productName}
                  </Text>
                  <View
                    style={[
                      styles.profitPill,
                      row.netProfit < 0 && styles.lossPill,
                    ]}>
                    <Text
                      style={[
                        styles.profitPillText,
                        row.netProfit < 0 && styles.lossPillText,
                      ]}>
                      {row.marginPercent.toFixed(1)}%
                    </Text>
                  </View>
                </View>
                <Text style={styles.secondaryText}>
                  {row.unitsSold} {row.unitsSold === 1 ? "unit" : "units"} sold
                </Text>

                <View style={styles.metrics}>
                  <Metric label="Revenue" value={formatPrice(row.revenue)} />
                  <Metric label="Cost" value={formatPrice(row.cogs)} />
                  <Metric label="Expenses" value={formatPrice(row.productExpenses)} />
                  <Metric
                    label="Net profit"
                    value={formatPrice(row.netProfit)}
                    tone={row.netProfit < 0 ? "loss" : "profit"}
                  />
                </View>

                <Pressable
                  onPress={() => openCosts(row)}
                  style={({ pressed }) => [styles.costButton, pressed && styles.pressed]}>
                  <Ionicons name="list-outline" size={16} color={MavoraColors.secondary} />
                  <Text style={styles.costButtonText}>Cost breakdown</Text>
                  <Ionicons name="chevron-forward" size={15} color={MavoraColors.secondary} />
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={costProduct !== null}
        transparent
        animationType="fade"
        onRequestClose={closeCosts}>
        <View style={styles.modalBackdrop}>
          {costProduct ? (
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <View style={styles.modalHeaderCopy}>
                  <Text style={styles.modalTitle}>Cost breakdown</Text>
                  <Text style={styles.modalSubtitle} numberOfLines={1}>
                    {costProduct.productName}
                  </Text>
                </View>
                <Pressable onPress={closeCosts} style={styles.modalClose}>
                  <Ionicons name="close" size={18} color={MavoraColors.textPrimary} />
                </Pressable>
              </View>

              <ScrollView
                contentContainerStyle={styles.modalBody}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}>
                <View style={styles.totalCard}>
                  <Text style={styles.totalLabel}>TOTAL UNIT COST</Text>
                  <Text style={styles.totalValue}>{formatPrice(totalUnitCost)}</Text>
                  <Text style={styles.totalHint}>
                    Sum of all parts. This replaces the product cost price for future sales.
                  </Text>
                </View>

                {costError ? (
                  <View style={styles.errorCard}>
                    <Text style={styles.errorText}>{costError}</Text>
                  </View>
                ) : null}

                {costLoading ? (
                  <View style={styles.inlineLoading}>
                    <ActivityIndicator color={MavoraColors.primary} />
                    <Text style={styles.secondaryText}>Loading cost items…</Text>
                  </View>
                ) : costItems.length === 0 ? (
                  <Text style={styles.secondaryText}>
                    No cost items yet. Add ingredients, packaging, or supplies below.
                  </Text>
                ) : (
                  <View style={styles.costList}>
                    {costItems.map((item) => (
                      <View key={item.id} style={styles.costItemRow}>
                        <View style={styles.costItemCopy}>
                          <Text style={styles.costItemName}>{item.name}</Text>
                          <Text style={styles.secondaryText}>
                            {item.quantity} {item.unit} × {formatPrice(item.unitCost)} ·{" "}
                            {item.category}
                          </Text>
                        </View>
                        <Text style={styles.costItemTotal}>
                          {formatPrice(item.lineTotal)}
                        </Text>
                        <Pressable
                          onPress={() => void removeCostItem(item.id)}
                          hitSlop={8}>
                          <Ionicons name="trash-outline" size={16} color={MavoraColors.danger} />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}

                <Text style={styles.formTitle}>Add cost item</Text>
                <Text style={styles.fieldLabel}>Name</Text>
                <TextInput
                  value={itemName}
                  onChangeText={setItemName}
                  placeholder="e.g. Sugar, cup, label"
                  placeholderTextColor="#8A817A"
                  style={styles.input}
                />

                <Text style={styles.fieldLabel}>Category</Text>
                <View style={styles.categoryRow}>
                  {PRODUCT_COST_CATEGORIES.map((category) => (
                    <Pressable
                      key={category}
                      onPress={() => setItemCategory(category)}
                      style={[
                        styles.smallChip,
                        itemCategory === category && styles.chipActive,
                      ]}>
                      <Text
                        style={[
                          styles.chipText,
                          itemCategory === category && styles.chipTextActive,
                        ]}>
                        {category}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <View style={styles.inputRow}>
                  <View style={styles.inputCol}>
                    <Text style={styles.fieldLabel}>Quantity</Text>
                    <TextInput
                      value={itemQuantity}
                      onChangeText={setItemQuantity}
                      placeholder="100"
                      placeholderTextColor="#8A817A"
                      keyboardType="decimal-pad"
                      style={styles.input}
                    />
                  </View>
                  <View style={styles.inputCol}>
                    <Text style={styles.fieldLabel}>Unit</Text>
                    <TextInput
                      value={itemUnit}
                      onChangeText={setItemUnit}
                      placeholder="g, pc, ml"
                      placeholderTextColor="#8A817A"
                      style={styles.input}
                    />
                  </View>
                  <View style={styles.inputCol}>
                    <Text style={styles.fieldLabel}>Cost per unit</Text>
                    <TextInput
                      value={itemUnitCost}
                      onChangeText={setItemUnitCost}
                      placeholder="0.06"
                      placeholderTextColor="#8A817A"
                      keyboardType="decimal-pad"
                      style={styles.input}
                    />
                  </View>
                </View>
                <Text style={styles.formHint}>
                  Example: 100 g sugar at ₱0.06 per g = ₱6.00.
                </Text>

                <Pressable
                  disabled={isSavingItem}
                  onPress={() => void addCostItem()}
                  style={[styles.saveButton, isSavingItem && styles.disabled]}>
                  {isSavingItem ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Ionicons name="add" size={17} color="#FFFFFF" />
                  )}
                  <Text style={styles.saveButtonText}>
                    {isSavingItem ? "Saving…" : "Add cost item"}
                  </Text>
                </Pressable>
              </ScrollView>
            </View>
          ) : null}
        </View>
      </Modal>
    </>
  );
}

function Metric({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "profit" | "loss";
}) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text
        style={[
          styles.metricValue,
          tone === "profit" && styles.metricProfit,
          tone === "loss" && styles.metricLoss,
        ]}>
        {value}
      </Text>
    </View>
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
  intro: { marginTop: 6, color: MavoraColors.textSecondary, fontSize: 13, lineHeight: 19 },
  filterRow: { flexDirection: "row", gap: 8, marginTop: 12, marginBottom: 14 },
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
  chipText: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "600" },
  chipTextActive: { color: MavoraColors.secondary, fontWeight: "800" },
  summaryCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#153B32",
  },
  summaryEyebrow: { color: "#CFE3DA", fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  summaryValue: { marginTop: 2, color: "#FFFFFF", fontSize: 28, fontWeight: "800" },
  summaryHint: { marginTop: 2, color: "#CFE3DA", fontSize: 11, lineHeight: 16 },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 7,
    paddingTop: 7,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.14)",
  },
  summaryRowLabel: { flex: 1, color: "#CFE3DA", fontSize: 11 },
  summaryRowValue: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  summaryFootnote: { marginTop: 8, color: "#A9C8BB", fontSize: 10, lineHeight: 14 },
  list: { gap: 10 },
  card: {
    padding: 14,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  productName: { flex: 1, color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  profitPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: "#E7F4EA",
  },
  lossPill: { backgroundColor: "#FFF1EF" },
  profitPillText: { color: MavoraColors.secondary, fontSize: 10, fontWeight: "800" },
  lossPillText: { color: MavoraColors.danger },
  secondaryText: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  metric: {
    flexGrow: 1,
    minWidth: 120,
    padding: 10,
    borderRadius: 11,
    backgroundColor: "#FAF8F5",
  },
  metricLabel: { color: MavoraColors.textSecondary, fontSize: 10, fontWeight: "700" },
  metricValue: { marginTop: 3, color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  metricProfit: { color: MavoraColors.secondary },
  metricLoss: { color: MavoraColors.danger },
  costButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  costButtonText: { flex: 1, color: MavoraColors.secondary, fontSize: 12, fontWeight: "700" },
  pressed: { opacity: 0.8 },
  emptyState: {
    minHeight: 220,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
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
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
    backgroundColor: "rgba(16, 20, 35, 0.55)",
  },
  modalCard: {
    width: "100%",
    maxWidth: 540,
    maxHeight: "90%",
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EFEAE4",
  },
  modalHeaderCopy: { flex: 1, minWidth: 0 },
  modalTitle: { color: MavoraColors.textPrimary, fontSize: 16, fontWeight: "800" },
  modalSubtitle: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 11 },
  modalClose: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#F1F3F8",
  },
  modalBody: { padding: 18, paddingBottom: 24 },
  totalCard: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#153B32",
    marginBottom: 12,
  },
  totalLabel: { color: "#CFE3DA", fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  totalValue: { marginTop: 2, color: "#FFFFFF", fontSize: 22, fontWeight: "800" },
  totalHint: { marginTop: 4, color: "#CFE3DA", fontSize: 10, lineHeight: 14 },
  inlineLoading: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 10 },
  costList: { gap: 8, marginBottom: 12 },
  costItemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EFEAE4",
    backgroundColor: "#FCFBF9",
  },
  costItemCopy: { flex: 1, minWidth: 0 },
  costItemName: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "800" },
  costItemTotal: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "800" },
  formTitle: {
    marginTop: 8,
    marginBottom: 4,
    color: MavoraColors.textPrimary,
    fontSize: 14,
    fontWeight: "800",
  },
  fieldLabel: {
    marginTop: 10,
    marginBottom: 4,
    color: MavoraColors.textSecondary,
    fontSize: 11,
    fontWeight: "700",
  },
  input: {
    minHeight: 42,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    color: MavoraColors.textPrimary,
    fontSize: 13,
  },
  categoryRow: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  smallChip: {
    minHeight: 32,
    justifyContent: "center",
    paddingHorizontal: 10,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  inputRow: { flexDirection: "row", gap: 8 },
  inputCol: { flex: 1, minWidth: 0 },
  formHint: { marginTop: 7, color: MavoraColors.textSecondary, fontSize: 10, lineHeight: 14 },
  saveButton: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 14,
    borderRadius: 12,
    backgroundColor: MavoraColors.secondary,
  },
  saveButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  disabled: { opacity: 0.6 },
});
