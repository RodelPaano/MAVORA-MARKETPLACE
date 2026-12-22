import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { MavoraColors } from "@/constants/theme";
import {
  ORDER_LIST_CATEGORIES,
  ORDER_LIST_SORTS,
  type OrderListCategory,
  type OrderListSort,
} from "@/features/orders/domain/usecases/order-list";

type Props = {
  category: OrderListCategory;
  counts: Record<OrderListCategory, number>;
  onCategoryChange: (category: OrderListCategory) => void;
  sort: OrderListSort;
  onSortChange: (sort: OrderListSort) => void;
  accentColor?: string;
  activeBackground?: string;
  activeBorder?: string;
};

/** Category tabs and sorting chips for customer and seller order lists. */
export function OrderListControls({
  category,
  counts,
  onCategoryChange,
  sort,
  onSortChange,
  accentColor = MavoraColors.secondary,
  activeBackground = "#E7F4EA",
  activeBorder = "#BFE0CE",
}: Props) {
  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryRow}>
        {ORDER_LIST_CATEGORIES.map((item) => {
          const active = category === item.key;
          return (
            <Pressable
              key={item.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => onCategoryChange(item.key)}
              style={[
                styles.categoryTab,
                active && {
                  backgroundColor: activeBackground,
                  borderColor: activeBorder,
                },
              ]}>
              <Text style={[styles.categoryText, active && { color: accentColor, fontWeight: "800" }]}>
                {item.label}
              </Text>
              <View style={[styles.countBadge, active && { backgroundColor: "#FFFFFF" }]}>
                <Text style={[styles.countText, active && { color: accentColor }]}>
                  {counts[item.key] ?? 0}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.sortRow}>
        <Ionicons name="swap-vertical-outline" size={15} color={MavoraColors.textSecondary} />
        <Text style={styles.sortLabel}>Sort</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.sortScroll}
          contentContainerStyle={styles.sortChips}>
          {ORDER_LIST_SORTS.map((item) => {
            const active = sort === item.key;
            return (
              <Pressable
                key={item.key}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => onSortChange(item.key)}
                style={[
                  styles.sortChip,
                  active && {
                    backgroundColor: activeBackground,
                    borderColor: activeBorder,
                  },
                ]}>
                <Text style={[styles.sortText, active && { color: accentColor, fontWeight: "800" }]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: "100%", minWidth: 0, marginBottom: 14, gap: 9 },
  categoryRow: { gap: 8, paddingRight: 4 },
  categoryTab: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  categoryText: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "600" },
  countBadge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1EFED",
  },
  countText: { color: MavoraColors.textSecondary, fontSize: 10, fontWeight: "800" },
  sortRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  sortLabel: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "700" },
  sortScroll: { flex: 1, minWidth: 0 },
  sortChips: { gap: 6, paddingRight: 4 },
  sortChip: {
    minHeight: 32,
    justifyContent: "center",
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  sortText: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "600" },
});
