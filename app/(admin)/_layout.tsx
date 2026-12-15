import { Stack } from "expo-router";

import { AdminWorkspaceLayout } from "@/features/admin/presentation/layouts/admin-workspace-layout";

export default function AdminLayout() {
  return (
    <AdminWorkspaceLayout>
      <Stack screenOptions={{ headerShown: false }} />
    </AdminWorkspaceLayout>
  );
}