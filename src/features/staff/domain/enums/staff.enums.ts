/** Staff type options for a business membership. */
export type StaffType = "personal" | "pos";

/** Staff membership statuses. */
export type StaffStatus =
  | "pending"
  | "active"
  | "suspended"
  | "deactivated"
  | "removed";

/** Staff invitation statuses. */
export type StaffInviteStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "expired"
  | "revoked";

/** System role keys seeded for every business. */
export type StaffSystemRoleKey =
  | "owner"
  | "branch_manager"
  | "cashier"
  | "inventory_staff"
  | "customer_service";

/**
 * Permission keys mirror `public.business_permissions` in the database.
 * The server is the source of truth for access checks.
 */
export const StaffPermissions = {
  posAccess: "pos.access",
  posCreateSale: "pos.create_sale",
  posAcceptPayment: "pos.accept_payment",
  posVoidSale: "pos.void_sale",
  posRefund: "pos.refund",
  posApplyDiscount: "pos.apply_discount",

  ordersView: "orders.view",
  ordersUpdateStatus: "orders.update_status",
  ordersCancel: "orders.cancel",

  productsView: "products.view",
  productsCreate: "products.create",
  productsUpdate: "products.update",
  productsArchive: "products.archive",
  productsUpdatePrice: "products.update_price",

  stockView: "stock.view",
  stockReceive: "stock.receive",
  stockAdjust: "stock.adjust",
  stockTransfer: "stock.transfer",
  stockViewHistory: "stock.view_history",

  reportsViewBranch: "reports.view_branch",
  reportsViewStaff: "reports.view_staff",
  reportsViewBusiness: "reports.view_business",

  staffView: "staff.view",
  staffInvite: "staff.invite",
  staffManage: "staff.manage",
  staffAssignBranch: "staff.assign_branch",
  staffChangeRole: "staff.change_role",
  staffDeactivate: "staff.deactivate",

  settingsView: "settings.view",
  settingsUpdate: "settings.update",
  branchManage: "branch.manage",

  bookingsView: "bookings.view",
  bookingsManage: "bookings.manage",
} as const;

export type StaffPermission =
  (typeof StaffPermissions)[keyof typeof StaffPermissions];
