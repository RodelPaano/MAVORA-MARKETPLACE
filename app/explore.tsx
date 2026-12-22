import { View } from "react-native";

import GuestHomeScreen from "@/app-screens/guest-home-screen";
import { useMavoraTheme } from "@/features/shared/presentation/theme/theme-provider";

export default function ExploreRoute() {
  const { colors, isDark } = useMavoraTheme();
  return (
    <View
      key={isDark ? "dark" : "light"}
      style={{ flex: 1, backgroundColor: colors.background }}>
      <GuestHomeScreen />
    </View>
  );
}
