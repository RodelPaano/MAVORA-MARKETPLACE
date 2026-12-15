import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import {
  useMavoraTheme,
  type ThemeMode,
} from "@/features/shared/presentation/theme/theme-provider";

const OPTIONS: {
  value: ThemeMode;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: "light", label: "Light", icon: "sunny-outline" },
  { value: "dark", label: "Dark", icon: "moon-outline" },
  { value: "system", label: "System", icon: "phone-portrait-outline" },
];

type ThemeModePickerProps = {
  title?: string;
  description?: string;
  accent?: string;
};

/** Light, Dark, and System theme selector. Used by Customer, Seller, and Admin. */
export function ThemeModePicker({
  title = "Appearance",
  description = "Choose a light or dark theme, or follow your device setting.",
  accent,
}: ThemeModePickerProps) {
  const { mode, setMode, colors } = useMavoraTheme();
  const activeAccent = accent ?? colors.primary;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.divider },
      ]}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      <Text style={[styles.description, { color: colors.textSecondary }]}>
        {description}
      </Text>
      <View style={styles.options}>
        {OPTIONS.map((option) => {
          const active = mode === option.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setMode(option.value)}
              style={[
                styles.option,
                {
                  borderColor: active ? activeAccent : colors.divider,
                  backgroundColor: active ? `${activeAccent}1A` : colors.surfaceAlt,
                },
              ]}>
              <Ionicons
                name={option.icon}
                size={16}
                color={active ? activeAccent : colors.textSecondary}
              />
              <Text
                style={[
                  styles.optionLabel,
                  { color: active ? activeAccent : colors.textSecondary },
                  active && styles.optionLabelActive,
                ]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 14,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  title: { fontSize: 14, fontWeight: "800" },
  description: { marginTop: 3, fontSize: 12, lineHeight: 17 },
  options: { flexDirection: "row", gap: 8, marginTop: 11 },
  option: {
    flex: 1,
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 11,
    borderWidth: 1,
  },
  optionLabel: { fontSize: 12, fontWeight: "600" },
  optionLabelActive: { fontWeight: "800" },
});
