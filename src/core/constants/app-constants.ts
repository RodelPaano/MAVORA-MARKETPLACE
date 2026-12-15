/** App-wide constants mirrored from the Flutter `AppConstants` class. */
export const AppConstants = {
  appName: 'MAVORA',

  // Storage buckets
  productImagesBucket: 'product-images',
  paymentReceiptsBucket: 'payment-receipts',
  systemAssetsBucket: 'system-assets',
  businessLogosBucket: 'business-logos',
  avatarsBucket: 'avatars',

  maxImagesPerProduct: 3,

  pageSizeProducts: 20,
  pageSizeOrders: 20,
  pageSizeAuditLogs: 50,
} as const;

export const AppRoles = {
  customer: 'customer',
  seller: 'seller',
  admin: 'admin',
} as const;

export type AppRole = (typeof AppRoles)[keyof typeof AppRoles];

/**
 * Feature codes used by subscription plans and the `business_has_feature` RPC.
 * The same constants gate premium UI in the client.
 */
export const PlanFeature = {
  unlimitedBranches: 'unlimited_branches',
  unlimitedProducts: 'unlimited_products',
  orderManagement: 'order_management',
  expenseTracking: 'expense_tracking',
  salesReports: 'sales_reports',
  inventoryAlerts: 'inventory_alerts',
  advancedAnalytics: 'advanced_analytics',
  multiBranchReports: 'multi_branch_reports',
} as const;

export type PlanFeatureCode = (typeof PlanFeature)[keyof typeof PlanFeature];

export const planFeatures: PlanFeatureCode[] = Object.values(PlanFeature);

const planFeatureLabels: Record<PlanFeatureCode, string> = {
  [PlanFeature.unlimitedBranches]: 'Unlimited branches',
  [PlanFeature.unlimitedProducts]: 'Unlimited products',
  [PlanFeature.orderManagement]: 'Order management',
  [PlanFeature.expenseTracking]: 'Expense tracking',
  [PlanFeature.salesReports]: 'Sales reports',
  [PlanFeature.inventoryAlerts]: 'Low-stock alerts',
  [PlanFeature.advancedAnalytics]: 'Advanced analytics',
  [PlanFeature.multiBranchReports]: 'Multi-branch reports',
};

export function planFeatureLabel(code: string): string {
  return planFeatureLabels[code as PlanFeatureCode] ?? code;
}
