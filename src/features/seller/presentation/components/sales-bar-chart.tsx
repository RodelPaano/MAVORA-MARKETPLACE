import { StyleSheet, Text, View } from "react-native";

import { MavoraColors } from "@/constants/theme";

export type SalesBar = {
  label: string;
  value: number;
};

const formatShortPrice = (value: number) => {
  if (value >= 1000000) return `₱${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `₱${(value / 1000).toFixed(1)}k`;
  return `₱${Math.round(value)}`;
};

/**
 * Small bar chart drawn with plain views, so the seller app needs no extra
 * chart library. Bars scale against the largest value in the list.
 */
export function SalesBarChart({
  bars,
  accent = MavoraColors.secondary,
  height = 132,
  emptyLabel = "No sales in this period yet.",
}: {
  bars: SalesBar[];
  accent?: string;
  height?: number;
  emptyLabel?: string;
}) {
  const max = bars.reduce((highest, bar) => Math.max(highest, bar.value), 0);
  const hasSales = max > 0;

  return (
    <View style={styles.wrapper}>
      <View style={[styles.plot, { height }]}>
        {bars.map((bar, index) => {
          const ratio = hasSales ? bar.value / max : 0;
          const barHeight = hasSales ? Math.max(3, ratio * (height - 12)) : 3;
          return (
            <View key={`${bar.label}-${index}`} style={styles.column}>
              <Text numberOfLines={1} style={styles.valueLabel}>
                {bar.value > 0 ? formatShortPrice(bar.value) : ""}
              </Text>
              <View
                accessibilityLabel={`${bar.label}: ${formatShortPrice(bar.value)}`}
                style={[
                  styles.bar,
                  {
                    height: barHeight,
                    backgroundColor: hasSales && bar.value > 0 ? accent : "#E7E3DE",
                  },
                ]}
              />
            </View>
          );
        })}
      </View>
      <View style={styles.labelRow}>
        {bars.map((bar, index) => (
          <Text key={`${bar.label}-label-${index}`} numberOfLines={1} style={styles.axisLabel}>
            {bar.label}
          </Text>
        ))}
      </View>
      {!hasSales ? <Text style={styles.emptyText}>{emptyLabel}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  plot: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 6,
  },
  column: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
  },
  valueLabel: {
    color: MavoraColors.textSecondary,
    fontSize: 8,
    fontWeight: "700",
  },
  bar: {
    width: "100%",
    maxWidth: 40,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  labelRow: { flexDirection: "row", gap: 6 },
  axisLabel: {
    flex: 1,
    color: MavoraColors.textSecondary,
    fontSize: 9,
    textAlign: "center",
  },
  emptyText: {
    marginTop: 4,
    color: MavoraColors.textSecondary,
    fontSize: 11,
  },
});
