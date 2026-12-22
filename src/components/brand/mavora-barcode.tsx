import { StyleSheet, View } from "react-native";

type MavoraBarcodeProps = {
  code: string;
  width?: number;
  height?: number;
  color?: string;
};

type Bar = { width: number; gap: number };

/** Builds a stable bar pattern from the code text. Same code, same bars. */
function barsFor(code: string): Bar[] {
  const clean = code.trim() || "0";
  const bars: Bar[] = [];
  let weight = 0;
  for (let index = 0; index < clean.length; index += 1) {
    const value = clean.charCodeAt(index) + (index % 5) * 11;
    weight += value;
    bars.push({ width: (value % 3) + 1, gap: ((value >> 2) % 2) + 1 });
    if (weight % 3 === 0) bars.push({ width: 1, gap: 1 });
  }
  return bars;
}

/**
 * A simple scannable-looking barcode for an order item code.
 * It is a visual reference of the saved product barcode, not a scanner image.
 */
export function MavoraBarcode({
  code,
  width = 150,
  height = 34,
  color = "#23201D",
}: MavoraBarcodeProps) {
  const bars = barsFor(code);
  const totalUnits = bars.reduce((sum, bar) => sum + bar.width + bar.gap, 0);
  const unit = Math.max(1, width / Math.max(totalUnits, 1));

  return (
    <View
      accessibilityLabel={`Barcode ${code}`}
      style={[styles.row, { width, height }]}>
      {bars.map((bar, index) => (
        <View
          key={`${index}-${bar.width}-${bar.gap}`}
          style={{
            width: Math.max(1, bar.width * unit),
            height: "100%",
            marginRight: Math.max(0.6, bar.gap * unit),
            backgroundColor: color,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "stretch",
    overflow: "hidden",
  },
});
