import { View } from "react-native";

import FounderScreen from "@/features/marketing/presentation/screens/founder-screen";
import { useMavoraTheme } from "@/features/shared/presentation/theme/theme-provider";

export default function AboutRoute() {
  const { colors, isDark } = useMavoraTheme();
  return (
    <View
      key={isDark ? "dark" : "light"}
      style={{ flex: 1, backgroundColor: colors.background }}>
      <FounderScreen />
    </View>
  );
}
