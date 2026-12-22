import { NotificationInboxScreen } from "@/features/notification/presentation/components/notification-inbox-screen";
import { resolveCustomerNotificationTarget } from "@/features/notification/presentation/routing/notification-target";

export default function NotificationsScreen() {
  return (
    <NotificationInboxScreen
      variant="customer"
      backFallback="/market"
      introWhenEmpty="Order updates and account notices appear here."
      emptyCopy="When a seller updates your order, you will see it here."
      resolveTarget={resolveCustomerNotificationTarget}
    />
  );
}
