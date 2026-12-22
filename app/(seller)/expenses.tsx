import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import { expenseCategories } from "@/core/constants/status";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import {
  createSellerExpense,
  deleteSellerExpense,
  fetchSellerExpenses,
  fetchSellerInventory,
  summarizeExpenseCategories,
  summarizeInventoryValuation,
  fetchSellerProducts,
  type SellerProduct,
  type SellerExpense,
} from "@/features/seller/presentation/controllers/seller.controller";
import {
  fetchSellerBusinesses,
  type SellerBusiness,
} from "@/features/seller/presentation/controllers/seller.controller";

const formatPrice = (value: number) =>
  value.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

const today = () => new Date().toISOString().slice(0, 10);

const labelFor = (category: string) =>
  category.replace(/_/g, " ").replace(/^\w/, (letter) => letter.toUpperCase());

export default function SellerExpensesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<SellerBusiness[]>([]);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [expenses, setExpenses] = useState<SellerExpense[]>([]);
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [productId, setProductId] = useState<string | null>(null);
  const [stockCost, setStockCost] = useState(0);
  const [isLoading, setIsLoading] = useState(Boolean(user?.id));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<string>("product_purchase");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [expenseDate, setExpenseDate] = useState(today());
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user?.id) {
      void Promise.resolve().then(() => {
        if (active) setIsLoading(false);
      });
      return () => {
        active = false;
      };
    }
    fetchSellerBusinesses(user.id)
      .then((result) => {
        if (!active) return;
        setBusinesses(result);
        setBusinessId((current) => current ?? result[0]?.id ?? null);
        if (!result.length) setIsLoading(false);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(cause instanceof Error ? cause.message : "Unable to load your businesses.");
        setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const userId = user?.id;

  const load = useCallback(async () => {
    if (!businessId || !userId) return;
    setIsLoading(true);
    setError(null);
    try {
      const [nextExpenses, inventory, nextProducts] = await Promise.all([
        fetchSellerExpenses(businessId),
        fetchSellerInventory(userId).catch(() => []),
        fetchSellerProducts(businessId).catch(() => []),
      ]);
      setExpenses(nextExpenses);
      setStockCost(summarizeInventoryValuation(inventory).totalCost);
      setProducts(nextProducts);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load expenses.");
    } finally {
      setIsLoading(false);
    }
  }, [businessId, userId]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const categoryTotals = summarizeExpenseCategories(expenses);
  const totalCost = total + stockCost;

  const addExpense = async () => {
    if (!user?.id || !businessId) return;
    setIsSaving(true);
    setError(null);
    try {
      await createSellerExpense({
        businessId,
        createdBy: user.id,
        category,
        amount: Number(amount),
        description,
        expenseDate,
        productId,
      });
      setAmount("");
      setDescription("");
      setExpenseDate(today());
      setProductId(null);
      setIsFormOpen(false);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save this expense.");
    } finally {
      setIsSaving(false);
    }
  };

  const removeExpense = async (expenseId: string) => {
    setError(null);
    try {
      await deleteSellerExpense(expenseId);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to delete this expense.");
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={() => void load()}
          tintColor={MavoraColors.primary}
        />
      }>
      <Text style={styles.eyebrow}>SELLER WORKSPACE</Text>
      <Text style={styles.title}>Expenses</Text>
      <Text style={styles.intro}>
        Track what you spend on stock, fuel, packaging and other business costs.
      </Text>

      {businesses.length > 1 ? (
        <View style={styles.chipRow}>
          {businesses.map((business) => (
            <Pressable
              key={business.id}
              onPress={() => {
                setBusinessId(business.id);
                setProductId(null);
              }}
              style={[styles.chip, businessId === business.id && styles.chipActive]}>
              <Text
                style={[styles.chipText, businessId === business.id && styles.chipTextActive]}>
                {business.name}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <Pressable
        onPress={() => router.push("/seller-profitability")}
        style={styles.profitLink}>
        <Ionicons name="trending-up-outline" size={16} color={MavoraColors.secondary} />
        <Text style={styles.profitLinkText}>See profit and cost per product</Text>
        <Ionicons name="chevron-forward" size={15} color={MavoraColors.secondary} />
      </Pressable>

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
          <Ionicons name="storefront-outline" size={34} color={MavoraColors.primary} />
          <Text style={styles.emptyTitle}>No business yet</Text>
          <Text style={styles.secondaryText}>Create or join a business to log expenses.</Text>
        </View>
      ) : (
        <>
          <View style={styles.totalCard}>
            <Text style={styles.secondaryText}>TOTAL COST OF THE BUSINESS</Text>
            <Text style={styles.totalValue}>{formatPrice(totalCost)}</Text>
            <Text style={styles.secondaryText}>
              Calculated for you · stock on hand plus recorded expenses
            </Text>
            <View style={styles.autoRow}>
              <Text style={styles.autoLabel}>Stock on hand (automatic)</Text>
              <Text style={styles.autoValue}>{formatPrice(stockCost)}</Text>
            </View>
            <View style={styles.autoRow}>
              <Text style={styles.autoLabel}>
                Recorded expenses ({expenses.length})
              </Text>
              <Text style={styles.autoValue}>{formatPrice(total)}</Text>
            </View>
          </View>

          {categoryTotals.length ? (
            <View style={styles.breakdownCard}>
              <Text style={styles.cardTitle}>Where the money goes</Text>
              {categoryTotals.map((item) => (
                <View key={item.category} style={styles.breakdownRow}>
                  <Text style={styles.secondaryText}>{item.label}</Text>
                  <Text style={styles.breakdownValue}>{formatPrice(item.total)}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {isFormOpen ? (
            <View style={styles.formCard}>
              <Text style={styles.cardTitle}>New expense</Text>
              <Text style={styles.fieldLabel}>Category</Text>
              <View style={styles.chipRow}>
                {expenseCategories.map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => setCategory(item)}
                    style={[styles.chip, category === item && styles.chipActive]}>
                    <Text style={[styles.chipText, category === item && styles.chipTextActive]}>
                      {labelFor(item)}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Text style={styles.fieldLabel}>Amount</Text>
              <TextInput
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                placeholderTextColor="#8A817A"
                keyboardType="decimal-pad"
                style={styles.input}
              />
              <Text style={styles.fieldLabel}>Link to a product (optional)</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.productChipRow}>
                <Pressable
                  onPress={() => setProductId(null)}
                  style={[styles.chip, productId === null && styles.chipActive]}>
                  <Text
                    style={[styles.chipText, productId === null && styles.chipTextActive]}>
                    Business-wide cost
                  </Text>
                </Pressable>
                {products.map((product) => (
                  <Pressable
                    key={product.id}
                    onPress={() => setProductId(product.id)}
                    style={[styles.chip, productId === product.id && styles.chipActive]}>
                    <Text
                      numberOfLines={1}
                      style={[styles.chipText, productId === product.id && styles.chipTextActive]}>
                      {product.name}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              <Text style={styles.fieldLabel}>Date (YYYY-MM-DD)</Text>
              <TextInput
                value={expenseDate}
                onChangeText={setExpenseDate}
                placeholder="2026-01-31"
                placeholderTextColor="#8A817A"
                style={styles.input}
              />
              <Text style={styles.fieldLabel}>Description</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="What was this for?"
                placeholderTextColor="#8A817A"
                style={styles.input}
              />
              <View style={styles.formActions}>
                <Pressable onPress={() => setIsFormOpen(false)} style={styles.secondaryButton}>
                  <Text style={styles.secondaryButtonText}>Cancel</Text>
                </Pressable>
                <Pressable
                  disabled={isSaving}
                  onPress={() => void addExpense()}
                  style={styles.primaryButton}>
                  {isSaving ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.primaryButtonText}>Save expense</Text>
                  )}
                </Pressable>
              </View>
            </View>
          ) : (
            <Pressable onPress={() => setIsFormOpen(true)} style={styles.addButton}>
              <Ionicons name="add" size={18} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Add an expense</Text>
            </Pressable>
          )}

          {isLoading && expenses.length === 0 ? (
            <View style={styles.emptyState}>
              <ActivityIndicator size="large" color={MavoraColors.primary} />
              <Text style={styles.secondaryText}>Loading expenses…</Text>
            </View>
          ) : expenses.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="wallet-outline" size={32} color={MavoraColors.primary} />
              <Text style={styles.emptyTitle}>No expenses yet</Text>
              <Text style={styles.secondaryText}>Add your first cost above.</Text>
            </View>
          ) : (
            <View style={styles.list}>
              {expenses.map((expense) => (
                <View key={expense.id} style={styles.card}>
                  <View style={styles.cardCopy}>
                    <Text style={styles.cardTitle}>{labelFor(expense.category)}</Text>
                    <Text style={styles.secondaryText}>
                      {expense.expenseDate}
                      {expense.productName ? ` · ${expense.productName}` : ""}
                      {expense.description ? ` · ${expense.description}` : ""}
                    </Text>
                  </View>
                  <Text style={styles.amount}>{formatPrice(expense.amount)}</Text>
                  <Pressable onPress={() => void removeExpense(expense.id)} hitSlop={8}>
                    <Ionicons name="trash-outline" size={16} color={MavoraColors.danger} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </>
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
    marginBottom: 14,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 },
  productChipRow: { gap: 8, paddingVertical: 2 },
  profitLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  profitLinkText: { flex: 1, color: MavoraColors.secondary, fontSize: 12, fontWeight: "700" },
  chip: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  chipActive: { backgroundColor: "#E7F4EA", borderColor: "#BFE0CE" },
  chipText: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "600" },
  chipTextActive: { color: MavoraColors.secondary, fontWeight: "700" },
  totalCard: {
    marginBottom: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  totalValue: { marginVertical: 4, color: MavoraColors.textPrimary, fontSize: 24, fontWeight: "800" },
  autoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: MavoraColors.divider,
  },
  autoLabel: { flex: 1, color: MavoraColors.textSecondary, fontSize: 11 },
  autoValue: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "800" },
  breakdownCard: {
    gap: 8,
    marginBottom: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  breakdownRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  breakdownValue: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "700" },
  addButton: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: MavoraColors.secondary,
  },
  addButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "700" },
  formCard: {
    marginBottom: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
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
  formActions: { flexDirection: "row", justifyContent: "flex-end", gap: 8, marginTop: 14 },
  secondaryButton: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  secondaryButtonText: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "700" },
  primaryButton: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: MavoraColors.secondary,
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  list: { gap: 9 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 13,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  cardCopy: { flex: 1 },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  secondaryText: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  amount: { color: MavoraColors.primary, fontSize: 13, fontWeight: "800" },
  emptyState: {
    minHeight: 200,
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
