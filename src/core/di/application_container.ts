import { lockServiceLocator } from "./service_locator";
import { setupAuthApplication } from "./auth_application";
import { setupAddressesApplication } from "./addresses_application";
import { setupAdminApplication } from "./admin_application";
import { setupCartApplication } from "./cart_application";
import { setupCustomerOrdersApplication } from "./customer_orders_application";
import { setupFavoritesApplication } from "./favorites_application";
import { setupMarketplaceApplication } from "./marketplace_application";
import { setupMessagingApplication } from "./messaging_application";
import { setupNotificationContainer } from "./notification.container";
import { setupPaymentApplication } from "./payment_application";
import { setupPosApplication } from "./pos_application";
import { setupProductApplication } from "./product_application";
import { setupReviewsApplication } from "./reviews_application";
import { setupSellerApplication } from "./seller_application";
import { setupStaffApplication } from "./staff_application";
import { setupSubscriptionApplication } from "./subscription_application";

type GlobalWithApplications = typeof globalThis & {
  __mavoraApplicationsReady?: boolean;
};

export function setupApplicationContainer(): void {
  const scope = globalThis as GlobalWithApplications;
  if (scope.__mavoraApplicationsReady) return;

  setupAuthApplication();
  setupAddressesApplication();
  setupAdminApplication();
  setupCartApplication();
  setupCustomerOrdersApplication();
  setupFavoritesApplication();
  setupMarketplaceApplication();
  setupMessagingApplication();
  setupNotificationContainer();
  setupPaymentApplication();
  setupPosApplication();
  setupProductApplication();
  setupReviewsApplication();
  setupSellerApplication();
  setupStaffApplication();
  setupSubscriptionApplication();
  lockServiceLocator();
  scope.__mavoraApplicationsReady = true;
}
