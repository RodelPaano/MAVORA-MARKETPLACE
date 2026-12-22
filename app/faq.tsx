import { View } from "react-native";

import FaqScreen from "@/features/help/presentation/screens/faq-screen";
import { useMavoraTheme } from "@/features/shared/presentation/theme/theme-provider";

export default function FaqRoute() {
  const { colors, isDark } = useMavoraTheme();
  return (
    <View
      key={isDark ? "dark" : "light"}
      style={{ flex: 1, backgroundColor: colors.background }}>
      <FaqScreen />
    </View>
  );
}
