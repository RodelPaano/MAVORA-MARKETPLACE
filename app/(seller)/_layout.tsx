import { Stack } from "expo-router";

import { SellerWorkspaceLayout } from "@/features/seller/presentation/layouts/seller-workspace-layout";

export default function SellerLayout() {
  return (
    <SellerWorkspaceLayout>
      <Stack screenOptions={{ headerShown: false }} />
    </SellerWorkspaceLayout>
  );
}
