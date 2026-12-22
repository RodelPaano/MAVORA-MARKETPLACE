import { usePathname, useRouter } from "expo-router";
import { useWindowDimensions } from "react-native";

import { NavBar } from "@/components/NavBar";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";

function getActiveTab(pathname: string) {
  if (pathname === "/favorites") return "Favorites";
  if (pathname === "/cart" || pathname.startsWith("/checkout/")) return "Cart";
  if (
    pathname === "/orders" ||
    pathname.startsWith("/order/") ||
    pathname.startsWith("/order-placed/")
  )
    return "Orders";
  if (pathname === "/addresses") return "Profile";
  if (pathname === "/messages" || pathname.startsWith("/messages/")) return "Messages";
  if (pathname === "/profile" || pathname === "/account-security") return "Profile";
  return "Market";
}

export function ResponsiveMarketplaceNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const { user } = useAuth();
  const isDesktop = width >= 1024;
  const isCompact = !isDesktop && (width < 520 || height < 720);

  return (
    <NavBar
      activeTab={getActiveTab(pathname)}
      setActiveTab={() => {}}
      isDesktop={isDesktop}
      isTablet={width >= 768 && width < 1024}
      isCompact={isCompact}
      onBecomeSellerPress={() =>
        router.push(user ? "/apply-seller" : "/sign-up")
      }
      onSettingsPress={() =>
        router.push(user ? "/account-security" : "/sign-in")
      }
      onNotificationsPress={() =>
        router.push(user ? "/notifications" : "/sign-in")
      }
    />
  );
}
