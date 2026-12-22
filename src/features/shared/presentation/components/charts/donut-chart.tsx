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
  size,
  thickness = 16,
  compact = false,
  centerLabel,
  emptyLabel = "Nothing to show yet.",
}: {
  slices: DonutSlice[];
  size?: number;
  thickness?: number;
  compact?: boolean;
  centerLabel?: string;
  emptyLabel?: string;
}) {
  const chartSize = size ?? (compact ? 104 : 132);
  const chartThickness = compact ? 12 : thickness;
  const total = slices.reduce((sum, slice) => sum + Math.max(0, slice.value), 0);
  const radius = (chartSize - chartThickness) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <View style={[styles.wrapper, compact && styles.wrapperCompact]}>
      <View
        style={[
          { width: chartSize, height: chartSize },
          compact && styles.donutCompact,
        ]}>
        <Svg width={chartSize} height={chartSize}>
          <Circle
            cx={chartSize / 2}
            cy={chartSize / 2}
            r={radius}
            stroke="#F1EEE9"
            strokeWidth={chartThickness}
            fill="none"
          />
          {total > 0
            ? slices.map((slice, index) => {
                const length = (Math.max(0, slice.value) / total) * circumference;
                const dash = `${length} ${circumference - length}`;
                const element = (
                  <Circle
                    key={`slice-${index}`}
                    cx={chartSize / 2}
                    cy={chartSize / 2}
                    r={radius}
                    stroke={slice.color}
                    strokeWidth={chartThickness}
                    strokeDasharray={dash}
                    strokeDashoffset={-offset}
                    fill="none"
                    transform={`rotate(-90 ${chartSize / 2} ${chartSize / 2})`}
                  />
                );
                offset += length;
                return element;
              })
            : null}
        </Svg>
        {total > 0 ? (
          <View style={styles.center}>
            <Text
              numberOfLines={1}
              style={[styles.centerValue, compact && styles.centerValueCompact]}>
              {centerLabel ?? shortPrice(total)}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={[styles.legend, compact && styles.legendCompact]}>
        {total === 0 ? (
          <Text style={styles.empty}>{emptyLabel}</Text>
        ) : (
          slices.map((slice, index) => (
            <View
              key={`legend-${index}`}
              style={[styles.legendRow, compact && styles.legendRowCompact]}>
              <View
                style={[
                  styles.dot,
                  compact && styles.dotCompact,
                  { backgroundColor: slice.color },
                ]}
              />
              <Text
                numberOfLines={1}
                style={[styles.legendLabel, compact && styles.legendLabelCompact]}>
                {slice.label}
              </Text>
              <Text
                style={[styles.legendValue, compact && styles.legendValueCompact]}>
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
  wrapperCompact: {
    flexDirection: "column",
    alignItems: "stretch",
    flexWrap: "nowrap",
    gap: 10,
  },
  donutCompact: { alignSelf: "center" },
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
  centerValueCompact: { fontSize: 11 },
  legend: { flex: 1, minWidth: 130, gap: 7 },
  legendCompact: { flex: 0, minWidth: 0, width: "100%", gap: 5 },
  legendRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  legendRowCompact: { gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotCompact: { width: 7, height: 7, borderRadius: 4 },
  legendLabel: { flex: 1, color: MavoraColors.textSecondary, fontSize: 11 },
  legendLabelCompact: { fontSize: 10.5 },
  legendValue: { color: MavoraColors.textPrimary, fontSize: 11, fontWeight: "700" },
  legendValueCompact: { fontSize: 10.5 },
  empty: { color: MavoraColors.textSecondary, fontSize: 11 },
});
