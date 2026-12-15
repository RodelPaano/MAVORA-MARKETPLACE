import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from "react-native-svg";

import { MavoraColors } from "@/constants/theme";

export type TrendPoint = {
  label: string;
  value: number;
};

const shortPrice = (value: number) => {
  if (value >= 1000000) return `₱${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `₱${(value / 1000).toFixed(1)}k`;
  return `₱${Math.round(value)}`;
};

/** Sales trend as a smooth line with a soft area below it. */
export function LineTrendChart({
  points,
  accent = MavoraColors.secondary,
  height = 148,
  emptyLabel = "No sales in this period yet.",
}: {
  points: TrendPoint[];
  accent?: string;
  height?: number;
  emptyLabel?: string;
}) {
  const [width, setWidth] = useState(0);
  const max = points.reduce((highest, point) => Math.max(highest, point.value), 0);
  const hasSales = max > 0;

  const paddingX = 4;
  const paddingTop = 10;
  const plotHeight = height - paddingTop - 4;
  const step = points.length > 1 ? (width - paddingX * 2) / (points.length - 1) : 0;

  const coords = points.map((point, index) => ({
    x: paddingX + step * index,
    y: paddingTop + plotHeight - (hasSales ? (point.value / max) * plotHeight : 0),
  }));

  const line = coords
    .map((coord, index) => `${index === 0 ? "M" : "L"}${coord.x.toFixed(1)},${coord.y.toFixed(1)}`)
    .join(" ");
  const area =
    coords.length > 0
      ? `${line} L${coords[coords.length - 1].x.toFixed(1)},${height} L${coords[0].x.toFixed(
          1,
        )},${height} Z`
      : "";

  return (
    <View style={styles.wrapper}>
      <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={{ height }}>
        {width > 0 && points.length > 0 ? (
          <Svg width={width} height={height}>
            <Defs>
              <LinearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={accent} stopOpacity="0.28" />
                <Stop offset="1" stopColor={accent} stopOpacity="0.02" />
              </LinearGradient>
            </Defs>
            <Line
              x1={0}
              y1={height - 4}
              x2={width}
              y2={height - 4}
              stroke={MavoraColors.divider}
              strokeWidth={1}
            />
            {hasSales ? <Path d={area} fill="url(#trendFill)" /> : null}
            <Path
              d={line}
              fill="none"
              stroke={hasSales ? accent : "#D8D3CD"}
              strokeWidth={2.4}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {coords.map((coord, index) => (
              <Circle
                key={`dot-${index}`}
                cx={coord.x}
                cy={coord.y}
                r={2.6}
                fill="#FFFFFF"
                stroke={hasSales ? accent : "#D8D3CD"}
                strokeWidth={1.6}
              />
            ))}
          </Svg>
        ) : null}
      </View>
      <View style={styles.labelRow}>
        {points.map((point, index) => (
          <Text key={`label-${index}`} numberOfLines={1} style={styles.axisLabel}>
            {point.label}
          </Text>
        ))}
      </View>
      {hasSales ? (
        <Text style={styles.hint}>Highest day: {shortPrice(max)}</Text>
      ) : (
        <Text style={styles.hint}>{emptyLabel}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  labelRow: { flexDirection: "row", gap: 4 },
  axisLabel: {
    flex: 1,
    color: MavoraColors.textSecondary,
    fontSize: 9,
    textAlign: "center",
  },
  hint: { color: MavoraColors.textSecondary, fontSize: 10 },
});
