import { AppConstants } from "@/core/constants/app-constants";
import { AppRpc, AppTables } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { createSignedUrl, guardedRpc, requireSupabase } from "@/core/services/supabase-service";
import type {
  AdminBusinessRowDto as RawBusinessRow,
  AdminOrderRowDto as RawOrderRow,
  AdminOrderDetailsDto as RawOrderDetails,
  AdminStaffRowDto as RawStaffRow,
  AdminApplicationRowDto as RawApplicationRow,
  AdminUserRpcRowDto as RawUserRow,
  AdminCategoryRowDto as RawCategoryRow,
  AdminPaymentRowDto as RawPaymentRow,
  AdminReviewRowDto as RawReviewRow,
} from "@/features/admin/data/dto/responses/admin-dto";
import type {
  AdminApplication,
  AdminBusiness,
  AdminCategory,
  AdminOrder,
  AdminOrderDetails,
  AdminReview,
  AdminStaff,
  AdminSubscriptionPayment,
  AdminUser,
  PlatformSummary,
} from "@/features/admin/data/models/admin.model";
import type { IAdminDataSource } from "@/features/admin/data/datasources/i-admin-data-source";

export type {
  AdminApplication,
  AdminBusiness,
  AdminCategory,
  AdminOrder,
  AdminOrderDetails,
  AdminReview,
  AdminStaff,
  AdminSubscriptionPayment,
  AdminUser,
  PlatformSummary,
} from "@/features/admin/data/models/admin.model";

function mapOrderDetailsRow(row: RawOrderDetails): AdminOrderDetails {
  return {
    id: row.id,
    orderNumber: row.orderNumber,
    status: row.status,
    paymentStatus: row.paymentStatus,
    fulfillmentType: row.fulfillmentType,
    paymentMethod: row.paymentMethod,
    subtotal: Number(row.subtotal) || 0,
    deliveryFee: Number(row.deliveryFee) || 0,
    total: Number(row.total) || 0,
    deliveryAddress: row.deliveryAddress,
    pickupTime: row.pickupTime,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    customerName: row.customerName?.trim() || "Customer",
    customerPhone: row.customerPhone,
    customerEmail: row.customerEmail,
    customerSuspended: Boolean(row.customerSuspended),
    customerOrderRestrictedUntil: row.customerOrderRestrictedUntil,
    businessId: row.businessId,
    businessName: row.businessName?.trim() || "Business",
    businessOwnerName: row.businessOwnerName,
    businessStatus: row.businessStatus,
    branchName: row.branchName?.trim() || "Branch",
    branchAddress: row.branchAddress,
    branchContact: row.branchContact,
    items: (row.items ?? []).map((item) => ({
      id: item.id,
      productId: item.productId,
      productName: item.productName,
      quantity: Number(item.quantity) || 0,
      unitPrice: Number(item.unitPrice) || 0,
      unitCost: Number(item.unitCost) || 0,
      subtotal: Number(item.subtotal) || 0,
    })),
    payments: (row.payments ?? []).map((payment) => ({
      id: payment.id,
      amount: Number(payment.amount) || 0,
      status: payment.status,
      receiptUrl: payment.receiptUrl,
      adminNotes: payment.adminNotes,
      reviewedAt: payment.reviewedAt,
      createdAt: payment.createdAt,
    })),
    statusHistory: (row.statusHistory ?? []).map((history) => ({
      id: history.id,
      status: history.status,
      notes: history.notes,
      changedByName: history.changedByName,
      createdAt: history.createdAt,
    })),
  };
}

function slugFrom(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Supabase operations for the admin console. */
export class AdminDataSource implements IAdminDataSource {
  async fetchPlatformSummary(
    fromDate: string,
    toDate: string,
  ): Promise<PlatformSummary | null> {
    try {
      const client = requireSupabase();
      const fromTs = `${fromDate}T00:00:00`;
      const toTs = `${toDate}T23:59:59`;
      const [bizRes, payRes, ordRes] = await Promise.all([
        client.from(AppTables.businesses).select("status").limit(2000),
        client
          .from(AppTables.subscriptionPayments)
          .select("amount, status, created_at")
          .gte("created_at", fromTs)
          .lte("created_at", toTs)
          .limit(2000),
        client
          .from(AppTables.orders)
          .select("total, created_at")
          .gte("created_at", fromTs)
          .lte("created_at", toTs)
          .limit(2000),
      ]);
      if (bizRes.error) throw bizRes.error;
      if (payRes.error) throw payRes.error;
      if (ordRes.error) throw ordRes.error;

      const businesses = (bizRes.data ?? []) as { status: string }[];
      const payments = (payRes.data ?? []) as {
        amount: number | string;
        status: string;
      }[];
      const orders = (ordRes.data ?? []) as { total: number | string }[];

      return {
        subscriptionRevenue: payments
          .filter((p) => p.status === "approved")
          .reduce((sum, p) => sum + Number(p.amount), 0),
        pendingPayments: payments
          .filter((p) => p.status === "pending")
          .reduce((sum, p) => sum + Number(p.amount), 0),
        activeBusinesses: businesses.filter((b) => b.status === "active").length,
        trialBusinesses: businesses.filter((b) => b.status === "trial").length,
        suspendedBusinesses: businesses.filter((b) => b.status === "suspended").length,
        totalOrders: orders.length,
        orderRevenue: orders.reduce((sum, o) => sum + Number(o.total), 0),
      };
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchBusinesses(): Promise<AdminBusiness[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.businesses)
        .select(
          "id, business_name, status, created_at, profiles(full_name), subscriptions(status, trial_ends_at, current_period_end, created_at)",
        )
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;

      return ((data ?? []) as unknown as RawBusinessRow[]).map((row) => {
        const owner = Array.isArray(row.profiles) ? row.profiles[0] ?? null : row.profiles;
        const subscriptions = Array.isArray(row.subscriptions)
          ? row.subscriptions
          : row.subscriptions
            ? [row.subscriptions]
            : [];
        const latestSubscription = subscriptions
          .slice()
          .sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""))[0] ?? null;
        return {
          id: row.id,
          name: row.business_name,
          status: row.status,
          ownerName: owner?.full_name?.trim() || "No name on profile",
          createdAt: row.created_at,
          subscriptionStatus: latestSubscription?.status ?? null,
          trialEndsAt: latestSubscription?.trial_ends_at ?? null,
          currentPeriodEnd: latestSubscription?.current_period_end ?? null,
        };
      });
    } catch (error) {
      throw mapError(error);
    }
  }

  async reviewBusiness(
    businessId: string,
    action: "approve" | "reject",
    notes: string | null,
  ): Promise<void> {
    try {
      const { error } = await guardedRpc("admin_approve_business", {
        p_business_id: businessId,
        p_action: action,
        p_admin_notes: notes,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchOrders(): Promise<AdminOrder[]> {
    try {
      const client = requireSupabase();
      const pageSize = 1000;
      const rows: RawOrderRow[] = [];

      for (let page = 0; page < 20; page += 1) {
        const from = page * pageSize;
        const { data, error } = await client
          .from(AppTables.orders)
          .select(
            "id, order_number, status, payment_status, total, created_at, businesses(id, business_name), branches(branch_name), profiles(full_name)",
          )
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .range(from, from + pageSize - 1);
        if (error) throw error;
        const pageRows = (data ?? []) as unknown as RawOrderRow[];
        rows.push(...pageRows);
        if (pageRows.length < pageSize) break;
      }

      return rows.map((row) => {
        const business = Array.isArray(row.businesses)
          ? row.businesses[0] ?? null
          : row.businesses;
        const branch = Array.isArray(row.branches)
          ? row.branches[0] ?? null
          : row.branches;
        const customer = Array.isArray(row.profiles)
          ? row.profiles[0] ?? null
          : row.profiles;
        const businessName = business?.business_name ?? "Business";
        return {
          id: row.id,
          orderNumber: row.order_number,
          status: row.status,
          paymentStatus: row.payment_status,
          total: Number(row.total),
          createdAt: row.created_at,
          businessId: business?.id ?? businessName,
          businessName,
          branchName: branch?.branch_name ?? "Branch",
          customerName: customer?.full_name?.trim() || "Customer",
        };
      });
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchOrderDetails(orderId: string): Promise<AdminOrderDetails | null> {
    try {
      const { data, error } = await guardedRpc(AppRpc.adminGetOrderDetails, {
        p_order_id: orderId,
      });
      if (error) throw error;
      if (!data) return null;
      return mapOrderDetailsRow(data as unknown as RawOrderDetails);
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchStaff(): Promise<AdminStaff[]> {
    try {
      const { data, error } = await guardedRpc(AppRpc.adminListStaff);
      if (error) throw error;
      return ((data ?? []) as RawStaffRow[]).map((row) => ({
        memberId: row.member_id,
        businessId: row.business_id,
        businessName: row.business_name,
        profileId: row.profile_id,
        fullName: row.full_name?.trim() || "Staff",
        email: row.email,
        phone: row.phone_number,
        avatarUrl: row.avatar_url,
        staffType: row.staff_type,
        memberStatus: row.member_status,
        memberRole: row.member_role,
        roleName: row.role_name,
        accountRole: row.account_role,
        isSuspended: Boolean(row.is_suspended),
        branches: row.branches,
        createdAt: row.created_at,
        removedAt: row.removed_at,
        lastSignInAt: row.last_sign_in_at,
      }));
    } catch (error) {
      throw mapError(error);
    }
  }

  async setStaffSuspended(memberId: string, suspended: boolean): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.adminSetStaffSuspended, {
        p_member_id: memberId,
        p_suspended: suspended,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async setStaffBlocked(memberId: string, blocked: boolean): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.adminSetStaffBlocked, {
        p_member_id: memberId,
        p_blocked: blocked,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async deleteStaff(memberId: string): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.adminDeleteStaff, {
        p_member_id: memberId,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchApplications(): Promise<AdminApplication[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.sellerApplications)
        .select(
          "id, profile_id, business_name, business_type, description, contact_number, status, created_at, profiles!seller_applications_profile_id_fkey(full_name)",
        )
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;

      return ((data ?? []) as unknown as RawApplicationRow[]).map((row) => {
        const profile = Array.isArray(row.profiles)
          ? row.profiles[0] ?? null
          : row.profiles;
        return {
          id: row.id,
          profileId: row.profile_id,
          applicantName: profile?.full_name?.trim() || "No name on profile",
          businessName: row.business_name,
          businessType: row.business_type,
          description: row.description,
          contactNumber: row.contact_number,
          status: row.status,
          createdAt: row.created_at,
        };
      });
    } catch (error) {
      throw mapError(error);
    }
  }

  async reviewApplication(
    applicationId: string,
    status: "approved" | "rejected",
    notes: string | null,
  ): Promise<void> {
    try {
      const { error } = await guardedRpc("admin_review_seller_application", {
        p_application_id: applicationId,
        p_status: status,
        p_admin_notes: notes,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchUsers(): Promise<AdminUser[]> {
    try {
      const { data, error } = await guardedRpc(AppRpc.adminListUsers);
      if (error) throw error;

      return ((data ?? []) as RawUserRow[]).map((row) => ({
        id: row.id,
        email: row.email,
        fullName: row.full_name?.trim() || "No name set",
        phone: row.phone_number,
        avatarUrl: row.avatar_url,
        role: row.role,
        isSuspended: row.is_suspended,
        orderRestrictedUntil: row.order_restricted_until,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        lastSignInAt: row.last_sign_in_at,
      }));
    } catch (error) {
      throw mapError(error);
    }
  }

  async setUserSuspended(userId: string, suspended: boolean): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.adminSetUserSuspended, {
        p_user_id: userId,
        p_suspended: suspended,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async deleteUser(userId: string): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.adminDeleteUser, {
        p_user_id: userId,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchCategories(): Promise<AdminCategory[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.categories)
        .select("id, name, is_active, created_at")
        .order("name");
      if (error) throw error;

      return ((data ?? []) as RawCategoryRow[]).map((row) => ({
        id: row.id,
        name: row.name,
        slug: slugFrom(row.name),
        isActive: row.is_active,
        createdAt: row.created_at ?? null,
      }));
    } catch (error) {
      throw mapError(error);
    }
  }

  async createCategory(name: string): Promise<void> {
    const trimmed = name.trim();
    if (trimmed.length < 2) throw new Error("Enter a category name.");
    try {
      const { error } = await requireSupabase()
        .from(AppTables.categories)
        .insert({ name: trimmed, is_active: true });
      if (error) {
        if ((error as { code?: string }).code === "23505") {
          throw new Error("A category with that name or slug already exists.");
        }
        throw error;
      }
    } catch (error) {
      throw mapError(error);
    }
  }

  async setCategoryActive(categoryId: string, isActive: boolean): Promise<void> {
    try {
      const { error } = await requireSupabase()
        .from(AppTables.categories)
        .update({ is_active: isActive })
        .eq("id", categoryId);
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchSubscriptionPayments(): Promise<AdminSubscriptionPayment[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.subscriptionPayments)
        .select(
          "id, amount, payment_method, reference_number, receipt_url, admin_notes, reviewed_at, status, created_at, businesses(business_name), subscription_plans(plan_name)",
        )
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;

      return ((data ?? []) as unknown as RawPaymentRow[]).map((row) => {
        const business = Array.isArray(row.businesses)
          ? row.businesses[0] ?? null
          : row.businesses;
        const plan = Array.isArray(row.subscription_plans)
          ? row.subscription_plans[0] ?? null
          : row.subscription_plans;
        return {
          id: row.id,
          businessName: business?.business_name ?? "Business",
          planName: plan?.plan_name ?? null,
          amount: Number(row.amount),
          method: row.payment_method,
          reference: row.reference_number,
          receiptPath: row.receipt_url?.trim() ? row.receipt_url : null,
          status: row.status,
          adminNotes: row.admin_notes,
          reviewedAt: row.reviewed_at,
          createdAt: row.created_at,
        };
      });
    } catch (error) {
      throw mapError(error);
    }
  }

  async getSubscriptionReceiptUrl(storagePath: string): Promise<string> {
    try {
      return await createSignedUrl(
        AppConstants.paymentReceiptsBucket,
        storagePath,
        300,
      );
    } catch (error) {
      throw mapError(error);
    }
  }

  async reviewSubscriptionPayment(
    paymentId: string,
    action: "approve" | "reject",
    notes: string | null,
  ): Promise<void> {
    try {
      const { error } = await guardedRpc("verify_subscription_payment", {
        p_payment_id: paymentId,
        p_action: action,
        p_admin_notes: notes,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchReviews(): Promise<AdminReview[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.productReviews)
        .select(
          "id, order_id, product_id, customer_id, rating, feedback, created_at, updated_at, products(name), businesses(business_name), profiles(full_name)",
        )
        .order("created_at", { ascending: false })
        .limit(300);
      if (error) throw error;

      return ((data ?? []) as unknown as RawReviewRow[]).map((row) => {
        const product = Array.isArray(row.products)
          ? row.products[0] ?? null
          : row.products;
        const business = Array.isArray(row.businesses)
          ? row.businesses[0] ?? null
          : row.businesses;
        const profile = Array.isArray(row.profiles)
          ? row.profiles[0] ?? null
          : row.profiles;
        return {
          id: row.id,
          orderId: row.order_id,
          productName: product?.name?.trim() || "Product",
          businessName: business?.business_name?.trim() || "Business",
          customerId: row.customer_id ?? "",
          reviewerName: profile?.full_name?.trim() || "Verified buyer",
          rating: Number(row.rating),
          feedback: row.feedback?.trim() || null,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        };
      });
    } catch (error) {
      throw mapError(error);
    }
  }

  async updateReview(
    reviewId: string,
    rating: number,
    feedback: string | null,
  ): Promise<void> {
    try {
      const { error } = await requireSupabase()
        .from(AppTables.productReviews)
        .update({ rating, feedback })
        .eq("id", reviewId);
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }
}

const dataSource = new AdminDataSource();

export async function fetchPlatformSummary(
  fromDate: string,
  toDate: string,
): Promise<PlatformSummary | null> {
  return dataSource.fetchPlatformSummary(fromDate, toDate);
}

export async function fetchAdminBusinesses(): Promise<AdminBusiness[]> {
  return dataSource.fetchBusinesses();
}

export async function reviewBusiness(
  businessId: string,
  action: "approve" | "reject",
  notes: string | null,
): Promise<void> {
  await dataSource.reviewBusiness(businessId, action, notes);
}

export async function fetchAdminOrders(): Promise<AdminOrder[]> {
  return dataSource.fetchOrders();
}

export async function fetchAdminApplications(): Promise<AdminApplication[]> {
  return dataSource.fetchApplications();
}

export async function reviewApplication(
  applicationId: string,
  status: "approved" | "rejected",
  notes: string | null,
): Promise<void> {
  await dataSource.reviewApplication(applicationId, status, notes);
}

export async function fetchAdminUsers(): Promise<AdminUser[]> {
  return dataSource.fetchUsers();
}

export async function setAdminUserSuspended(
  userId: string,
  suspended: boolean,
): Promise<void> {
  await dataSource.setUserSuspended(userId, suspended);
}

export async function deleteAdminUser(userId: string): Promise<void> {
  await dataSource.deleteUser(userId);
}

export async function fetchAdminCategories(): Promise<AdminCategory[]> {
  return dataSource.fetchCategories();
}

export async function createAdminCategory(name: string): Promise<void> {
  await dataSource.createCategory(name);
}

export async function setAdminCategoryActive(
  categoryId: string,
  isActive: boolean,
): Promise<void> {
  await dataSource.setCategoryActive(categoryId, isActive);
}

export async function fetchAdminSubscriptionPayments(): Promise<
  AdminSubscriptionPayment[]
> {
  return dataSource.fetchSubscriptionPayments();
}

export async function fetchAdminSubscriptionReceiptUrl(
  storagePath: string,
): Promise<string> {
  return dataSource.getSubscriptionReceiptUrl(storagePath);
}

export async function reviewSubscriptionPayment(
  paymentId: string,
  action: "approve" | "reject",
  notes: string | null,
): Promise<void> {
  await dataSource.reviewSubscriptionPayment(paymentId, action, notes);
}

export async function fetchAdminReviews(): Promise<AdminReview[]> {
  return dataSource.fetchReviews();
}

export async function updateAdminReview(
  reviewId: string,
  rating: number,
  feedback: string | null,
): Promise<void> {
  await dataSource.updateReview(reviewId, rating, feedback);
}

