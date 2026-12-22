import { Ionicons } from "@expo/vector-icons";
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
import {
  createAdminCategory,
  fetchAdminCategories,
  setAdminCategoryActive,
  type AdminCategory,
} from "@/features/admin/presentation/controllers/admin.controller";

export default function AdminCategoriesScreen() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setCategories(await fetchAdminCategories());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load categories.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  const addCategory = async () => {
    setIsSaving(true);
    setError(null);
    try {
      await createAdminCategory(name);
      setName("");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to add this category.");
    } finally {
      setIsSaving(false);
    }
  };

  const toggle = async (category: AdminCategory) => {
    setError(null);
    try {
      await setAdminCategoryActive(category.id, !category.isActive);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update this category.");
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
          tintColor={MavoraColors.admin}
        />
      }>
      <Text style={styles.eyebrow}>ADMIN CONSOLE</Text>
      <Text style={styles.title}>Categories</Text>
      <Text style={styles.intro}>
        Categories group products in the marketplace. Hidden categories stop showing in lists.
      </Text>

      <View style={styles.addRow}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="New category name"
          placeholderTextColor="#8A817A"
          style={styles.input}
        />
        <Pressable
          disabled={isSaving || !name.trim()}
          onPress={() => void addCategory()}
          style={[styles.addButton, (isSaving || !name.trim()) && styles.disabled]}>
          {isSaving ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Ionicons name="add" size={18} color="#FFFFFF" />
          )}
        </Pressable>
      </View>

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => void load()}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {isLoading && categories.length === 0 ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.admin} />
        </View>
      ) : categories.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="pricetags-outline" size={32} color={MavoraColors.admin} />
          <Text style={styles.emptyTitle}>No categories yet</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {categories.map((category) => (
            <View key={category.id} style={styles.card}>
              <View style={styles.cardCopy}>
                <Text style={styles.cardTitle}>{category.name}</Text>
                <Text style={styles.secondaryText}>/{category.slug}</Text>
              </View>
              <Pressable onPress={() => void toggle(category)} style={styles.toggleButton}>
                <Ionicons
                  name={category.isActive ? "eye-outline" : "eye-off-outline"}
                  size={16}
                  color={category.isActive ? MavoraColors.secondary : MavoraColors.textSecondary}
                />
                <Text
                  style={[
                    styles.toggleText,
                    category.isActive ? styles.toggleOn : styles.toggleOff,
                  ]}>
                  {category.isActive ? "Visible" : "Hidden"}
                </Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    maxWidth: 860,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 112,
    backgroundColor: "#F7F8FB",
  },
  eyebrow: { color: MavoraColors.admin, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 4, color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  intro: {
    marginTop: 6,
    marginBottom: 14,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  addRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
  input: {
    flex: 1,
    minHeight: 42,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    color: MavoraColors.textPrimary,
    fontSize: 13,
  },
  addButton: {
    width: 46,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MavoraColors.admin,
  },
  disabled: { opacity: 0.5 },
  list: { gap: 9 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  cardCopy: { flex: 1 },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  secondaryText: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 11 },
  toggleButton: { flexDirection: "row", alignItems: "center", gap: 5, paddingVertical: 4 },
  toggleText: { fontSize: 11, fontWeight: "700" },
  toggleOn: { color: MavoraColors.secondary },
  toggleOff: { color: MavoraColors.textSecondary },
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
  emptyTitle: { color: MavoraColors.textPrimary, fontSize: 16, fontWeight: "800" },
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
  retryText: { color: MavoraColors.admin, fontSize: 12, fontWeight: "700" },
});
