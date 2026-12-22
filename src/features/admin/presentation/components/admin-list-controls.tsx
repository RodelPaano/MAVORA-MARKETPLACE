import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { MavoraColors } from "@/constants/theme";
import {
  ADMIN_PERIOD_OPTIONS,
  adminPeriodCaption,
  type AdminPeriod,
} from "@/features/admin/presentation/controllers/admin.controller";

export function AdminSearchField({
  value,
  onChangeText,
  placeholder,
}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
}) {
  return (
    <View style={styles.searchWrap}>
      <Ionicons name="search" size={16} color={MavoraColors.textSecondary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8A817A"
        style={styles.searchInput}
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChangeText("")}>
          <Ionicons name="close-circle" size={16} color={MavoraColors.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function AdminPeriodTabs({
  value,
  onChange,
}: {
  value: AdminPeriod;
  onChange: (value: AdminPeriod) => void;
}) {
  return (
    <View style={styles.periodBlock}>
      <View style={styles.periodRow}>
        {ADMIN_PERIOD_OPTIONS.map((option) => {
          const active = value === option.key;
          return (
            <Pressable
              key={option.key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => onChange(option.key)}
              style={[styles.periodChip, active && styles.periodChipActive]}>
              <Text style={[styles.periodText, active && styles.periodTextActive]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.periodHint}>{adminPeriodCaption(value)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 42,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FFFFFF",
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    color: MavoraColors.textPrimary,
    fontSize: 13,
    paddingVertical: 8,
  },
  periodBlock: { marginBottom: 12 },
  periodRow: { flexDirection: "row", gap: 7 },
  periodChip: {
    flex: 1,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FFFFFF",
  },
  periodChipActive: { backgroundColor: "#E8EBF5", borderColor: "#B9C1DE" },
  periodText: {
    color: MavoraColors.textSecondary,
    fontSize: 11.5,
    fontWeight: "700",
  },
  periodTextActive: { color: MavoraColors.admin, fontWeight: "800" },
  periodHint: {
    marginTop: 5,
    color: MavoraColors.textSecondary,
    fontSize: 10,
    fontWeight: "600",
  },
});
