import { NotificationInboxScreen } from "@/features/notification/presentation/components/notification-inbox-screen";
import { resolveSellerNotificationTarget } from "@/features/notification/presentation/routing/notification-target";

export default function NotificationsScreen() {
  return (
    <NotificationInboxScreen
      variant="seller"
      backFallback="/seller-dashboard"
      introWhenEmpty="Order updates and account notices appear here."
      emptyCopy="When an order changes or an application is reviewed, you will see it here."
      resolveTarget={resolveSellerNotificationTarget}
    />
  );
}
