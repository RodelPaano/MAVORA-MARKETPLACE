import { NotificationInboxScreen } from "@/features/notification/presentation/components/notification-inbox-screen";
import { resolveAdminNotificationTarget } from "@/features/notification/presentation/routing/notification-target";

export function AdminNotificationsScreen() {
  return (
    <NotificationInboxScreen
      variant="admin"
      backFallback="/admin-dashboard"
      eyebrow="ADMIN CONSOLE"
      introWhenEmpty="New applications, payments and platform notices appear here."
      emptyCopy="New seller applications, subscription payments and platform notices will appear here."
      resolveTarget={resolveAdminNotificationTarget}
    />
  );
}
