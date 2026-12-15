import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { MavoraColors } from "@/constants/theme";

export type DonutSlice = {
  label: string;
  value: number;
  color: string;
};

export const CHART_COLORS = ["#1F7A5C", "#D65B25", "#3E70A8", "#7152A2", "#C9A227", "#8A817A"];

const shortPrice = (value: number) => {
  if (value >= 1000000) return `₱${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `₱${(value / 1000).toFixed(1)}k`;
  return `₱${Math.round(value)}`;
};

/** Ring chart with a legend, used for top products and cost breakdowns. */
export function DonutChart({
  slices,
  size = 132,
  thickness = 16,
  centerLabel,
  emptyLabel = "Nothing to show yet.",
}: {
  slices: DonutSlice[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  emptyLabel?: string;
}) {
  const total = slices.reduce((sum, slice) => sum + Math.max(0, slice.value), 0);
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <View style={styles.wrapper}>
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#F1EEE9"
            strokeWidth={thickness}
            fill="none"
          />
          {total > 0
            ? slices.map((slice, index) => {
                const length = (Math.max(0, slice.value) / total) * circumference;
                const dash = `${length} ${circumference - length}`;
                const element = (
                  <Circle
                    key={`slice-${index}`}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={slice.color}
                    strokeWidth={thickness}
                    strokeDasharray={dash}
                    strokeDashoffset={-offset}
                    fill="none"
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                  />
                );
                offset += length;
                return element;
              })
            : null}
        </Svg>
        {total > 0 ? (
          <View style={styles.center}>
            <Text numberOfLines={1} style={styles.centerValue}>
              {centerLabel ?? shortPrice(total)}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.legend}>
        {total === 0 ? (
          <Text style={styles.empty}>{emptyLabel}</Text>
        ) : (
          slices.map((slice, index) => (
            <View key={`legend-${index}`} style={styles.legendRow}>
              <View style={[styles.dot, { backgroundColor: slice.color }]} />
              <Text numberOfLines={1} style={styles.legendLabel}>
                {slice.label}
              </Text>
              <Text style={styles.legendValue}>
                {total > 0 ? `${Math.round((slice.value / total) * 100)}%` : ""}
              </Text>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flexDirection: "row", alignItems: "center", gap: 16, flexWrap: "wrap" },
  center: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  centerValue: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "800" },
  legend: { flex: 1, minWidth: 130, gap: 7 },
  legendRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { flex: 1, color: MavoraColors.textSecondary, fontSize: 11 },
  legendValue: { color: MavoraColors.textPrimary, fontSize: 11, fontWeight: "700" },
  empty: { color: MavoraColors.textSecondary, fontSize: 11 },
});
