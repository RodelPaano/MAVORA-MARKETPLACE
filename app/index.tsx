import { View } from "react-native";

import LandingScreen from "@/features/marketing/presentation/screens/landing-screen";
import { useMavoraTheme } from "@/features/shared/presentation/theme/theme-provider";

export default function IndexRoute() {
  const { colors, isDark } = useMavoraTheme();
  return (
    <View
      key={isDark ? "dark" : "light"}
      style={{ flex: 1, backgroundColor: colors.background }}>
      <LandingScreen />
    </View>
  );
}
