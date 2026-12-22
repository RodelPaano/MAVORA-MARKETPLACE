import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import {
  normalizeThemeTime,
  useMavoraTheme,
  type ThemeMode,
  type ThemeSchedule,
} from "@/features/shared/presentation/theme/theme-provider";
import type { MavoraThemePalette } from "@/constants/theme";

const OPTIONS: {
  value: ThemeMode;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: "light", label: "Light", icon: "sunny-outline" },
  { value: "dark", label: "Dark", icon: "moon-outline" },
  { value: "system", label: "System", icon: "phone-portrait-outline" },
  { value: "schedule", label: "Scheduled", icon: "time-outline" },
];

type TimeFieldProps = {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  colors: MavoraThemePalette;
  accent: string;
  onCommit(value: string): void;
};

function TimeField({ label, value, icon, colors, accent, onCommit }: TimeFieldProps) {
  const [draft, setDraft] = useState(value);
  const [hasError, setHasError] = useState(false);

  const [lastValue, setLastValue] = useState(value);
  if (lastValue !== value) {
    setLastValue(value);
    setDraft(value);
    setHasError(false);
  }

  const commit = () => {
    const normalized = normalizeThemeTime(draft);
    if (!normalized) {
      setHasError(true);
      return;
    }
    setHasError(false);
    setDraft(normalized);
    onCommit(normalized);
  };

  return (
    <View style={styles.timeField}>
      <View style={styles.timeLabelRow}>
        <Ionicons name={icon} size={13} color={accent} />
        <Text style={[styles.timeLabel, { color: colors.textPrimary }]}>{label}</Text>
      </View>
      <TextInput
        accessibilityLabel={label}
        value={draft}
        onChangeText={(text) => {
          setDraft(text);
          if (hasError) setHasError(false);
        }}
        onBlur={commit}
        onSubmitEditing={commit}
        placeholder="HH:MM"
        placeholderTextColor={colors.textSecondary}
        selectionColor={accent}
        maxLength={5}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="done"
        style={[
          styles.timeInput,
          {
            backgroundColor: colors.surface,
            borderColor: hasError ? colors.danger : colors.divider,
            color: colors.textPrimary,
          },
        ]}
      />
      {hasError ? (
        <Text style={[styles.timeError, { color: colors.danger }]}>
          Use 24-hour time like 18:00.
        </Text>
      ) : null}
    </View>
  );
}

type ThemeModePickerProps = {
  title?: string;
  description?: string;
  accent?: string;
};

/** Light, Dark, System, and Scheduled theme selector. Used by Customer, Seller, and Admin. */
export function ThemeModePicker({
  title = "Appearance",
  description = "Choose Light, Dark, System, or Scheduled to switch at your own time.",
  accent,
}: ThemeModePickerProps) {
  const { mode, setMode, colors, schedule, setSchedule, isDark } = useMavoraTheme();
  const activeAccent = accent ?? colors.primary;
  const [scheduleError, setScheduleError] = useState<string | null>(null);

  const updateSchedule = (changes: Partial<ThemeSchedule>) => {
    const next = { ...schedule, ...changes };
    if (next.darkStart === next.lightStart) {
      setScheduleError("Use different start times for Dark and Light mode.");
      return;
    }
    setScheduleError(null);
    setSchedule(next);
  };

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
              onPress={() => {
                setScheduleError(null);
                setMode(option.value);
              }}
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

      {mode === "schedule" ? (
        <View
          style={[
            styles.scheduleBox,
            { backgroundColor: colors.surfaceAlt, borderColor: colors.divider },
          ]}>
          <Text style={[styles.scheduleTitle, { color: colors.textPrimary }]}>
            Custom switch time
          </Text>
          <Text style={[styles.scheduleHint, { color: colors.textSecondary }]}>
            Use 24-hour time. The whole app turns dark at the dark start time and light at
            the light start time.
          </Text>
          <View style={styles.timeRow}>
            <TimeField
              label="Dark mode starts"
              value={schedule.darkStart}
              icon="moon-outline"
              colors={colors}
              accent={activeAccent}
              onCommit={(value) => updateSchedule({ darkStart: value })}
            />
            <TimeField
              label="Light mode starts"
              value={schedule.lightStart}
              icon="sunny-outline"
              colors={colors}
              accent={activeAccent}
              onCommit={(value) => updateSchedule({ lightStart: value })}
            />
          </View>
          {scheduleError ? (
            <Text style={[styles.scheduleError, { color: colors.danger }]}>
              {scheduleError}
            </Text>
          ) : null}
          <Text style={[styles.scheduleStatus, { color: activeAccent }]}>
            Right now: {isDark ? "Dark mode" : "Light mode"}
          </Text>
        </View>
      ) : null}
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
  options: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 11 },
  option: {
    flexGrow: 1,
    flexBasis: 104,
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
  scheduleBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  scheduleTitle: { fontSize: 12, fontWeight: "800" },
  scheduleHint: { marginTop: 3, fontSize: 11, lineHeight: 16 },
  timeRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 10 },
  timeField: { flexGrow: 1, flexBasis: 140 },
  timeLabelRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 5 },
  timeLabel: { fontSize: 11, fontWeight: "700" },
  timeInput: {
    minHeight: 42,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderRadius: 10,
    fontSize: 15,
    fontWeight: "700",
  },
  timeError: { marginTop: 4, fontSize: 10, lineHeight: 14 },
  scheduleError: { marginTop: 8, fontSize: 11, fontWeight: "600" },
  scheduleStatus: { marginTop: 10, fontSize: 11, fontWeight: "800" },
});
