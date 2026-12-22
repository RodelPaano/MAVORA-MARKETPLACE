import { StyleSheet, Text, View } from "react-native";

import { MavoraColors } from "@/constants/theme";

type ProviderBrand = {
  label: string;
  short: string;
  background: string;
  color: string;
};

const KNOWN_PROVIDERS: { keys: string[]; brand: ProviderBrand }[] = [
  {
    keys: ["gcash", "g cash"],
    brand: { label: "GCash", short: "G", background: "#0072CE", color: "#FFFFFF" },
  },
  {
    keys: ["maya", "paymaya", "pay maya"],
    brand: { label: "Maya", short: "M", background: "#111111", color: "#4CD964" },
  },
  {
    keys: ["grabpay", "grab pay", "grab"],
    brand: { label: "GrabPay", short: "G", background: "#00B14F", color: "#FFFFFF" },
  },
  {
    keys: ["shopeepay", "shopee pay", "shopee"],
    brand: { label: "ShopeePay", short: "S", background: "#EE4D2D", color: "#FFFFFF" },
  },
  {
    keys: ["gotyme", "go tyme"],
    brand: { label: "GoTyme", short: "T", background: "#0F3D91", color: "#FFD23F" },
  },
  {
    keys: ["seabank", "sea bank"],
    brand: { label: "SeaBank", short: "S", background: "#0B6E63", color: "#FFFFFF" },
  },
  {
    keys: ["paypal", "pay pal"],
    brand: { label: "PayPal", short: "P", background: "#003087", color: "#FFFFFF" },
  },
  {
    keys: ["coins.ph", "coinsph", "coins"],
    brand: { label: "Coins.ph", short: "C", background: "#00A5E0", color: "#FFFFFF" },
  },
];

function titleCase(value: string) {
  return value
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** Finds the e-wallet brand data from a provider name or payment method. */
export function resolvePaymentProvider(
  provider?: string | null,
  paymentMethod?: string | null,
): ProviderBrand | null {
  const raw = (provider ?? "").trim();
  if (raw) {
    const lower = raw.toLowerCase();
    const known = KNOWN_PROVIDERS.find((item) =>
      item.keys.some((key) => lower === key || lower.includes(key)),
    );
    if (known) return known.brand;
    return {
      label: titleCase(raw),
      short: titleCase(raw).charAt(0) || "W",
      background: MavoraColors.secondary,
      color: "#FFFFFF",
    };
  }

  if (paymentMethod === "gcash") {
    return KNOWN_PROVIDERS[0].brand;
  }
  return null;
}

type PaymentProviderBadgeProps = {
  provider?: string | null;
  paymentMethod?: string | null;
  size?: number;
  showLabel?: boolean;
};

/**
 * Small logo-style badge for the e-wallet used to pay an order.
 * Known e-wallets get their own colors and initial, others show a branded badge.
 */
export function PaymentProviderBadge({
  provider,
  paymentMethod,
  size = 26,
  showLabel = true,
}: PaymentProviderBadgeProps) {
  const brand = resolvePaymentProvider(provider, paymentMethod);
  if (!brand) return null;

  return (
    <View style={styles.row}>
      <View
        accessibilityLabel={`${brand.label} logo`}
        style={[
          styles.logo,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: brand.background,
          },
        ]}>
        <Text
          style={[
            styles.logoText,
            { color: brand.color, fontSize: Math.round(size * 0.48) },
          ]}>
          {brand.short}
        </Text>
      </View>
      {showLabel ? <Text style={styles.label}>{brand.label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 7 },
  logo: { alignItems: "center", justifyContent: "center" },
  logoText: { fontWeight: "900" },
  label: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "800" },
});
