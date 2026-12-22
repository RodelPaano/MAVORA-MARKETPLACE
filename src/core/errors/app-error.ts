/**
 * Typed application errors mirrored from the Flutter `AppException` hierarchy.
 *
 * Every layer throws these instead of raw Supabase errors so the UI can render
 * a safe, human-readable message without inspecting driver internals.
 */

export type AppErrorKind =
  | "validation"
  | "rate_limit"
  | "invalid_credentials"
  | "email_already_exists"
  | "session_expired"
  | "unauthenticated"
  | "staff_permission_denied"
  | "staff_not_found"
  | "branch_not_found"
  | "branch_not_assigned"
  | "account_suspended"
  | "configuration"
  | "email_not_confirmed"
  | "insufficient_stock"
  | "item_not_available"
  | "branch_inactive"
  | "no_delivery_zone"
  | "empty_order"
  | "file_too_large"
  | "invalid_file_type"
  | "upload_failed"
  | "subscription_inactive"
  | "application_not_found"
  | "payment_not_found"
  | "branch_location_not_set"
  | "store_not_found"
  | "store_not_accepting_orders"
  | "network"
  | "database_function_missing"
  | "an unexpected error occurred"
  | "unknown";

export class AppError extends Error {
  readonly kind: AppErrorKind;
  readonly cause?: unknown;

  constructor(kind: AppErrorKind, message: string, cause?: unknown) {
    super(message);
    this.name = "AppError";
    this.kind = kind;
    this.cause = cause;
  }
}

export const ValidationError = (message: string) =>
  new AppError("validation", message);

export const RateLimitExceededError = () =>
  new AppError(
    "rate_limit",
    "Too many attempts. Please try again in a few minutes.",
  );

export const InvalidCredentialsError = () =>
  new AppError("invalid_credentials", "Incorrect email or password.");

export const EmailAlreadyExistsError = () =>
  new AppError(
    "email_already_exists",
    "An account with that email already exists.",
  );

export const SessionExpiredError = () =>
  new AppError(
    "session_expired",
    "Your session has expired. Please log in again.",
  );

export const AnUnexpectedError = () =>
  new AppError(
    "an unexpected error occurred",
    "An unexpected error occurred. Please try again.",
  );

export const UnauthenticatedError = () =>
  new AppError("unauthenticated", "You must be logged in to continue.");

export const AccountSuspendedError = () =>
  new AppError(
    "account_suspended",
    "Your account has been suspended. Please contact support.",
  );

export const EmailNotConfirmedError = () =>
  new AppError(
    "email_not_confirmed",
    "Please confirm your email address before signing in. Check your inbox and spam folder.",
  );

export const InsufficientStockError = () =>
  new AppError(
    "insufficient_stock",
    "One or more items went out of stock. Please review your cart.",
  );

export const ItemNotAvailableError = () =>
  new AppError(
    "item_not_available",
    "That item is no longer available at this branch.",
  );

export const BranchInactiveError = () =>
  new AppError("branch_inactive", "This branch is no longer active.");

export const NoDeliveryZoneError = () =>
  new AppError(
    "no_delivery_zone",
    "Delivery is not available to that address yet.",
  );

export const EmptyOrderError = () =>
  new AppError("empty_order", "Order was not created. Please try again.");

export const FileTooLargeError = () =>
  new AppError("file_too_large", "File too large. Maximum size is 5MB.");

export const InvalidFileTypeError = () =>
  new AppError(
    "invalid_file_type",
    "Invalid file type. Use JPG, PNG, or WebP only.",
  );

export const UploadFailedError = (cause?: unknown) =>
  new AppError("upload_failed", "Upload failed. Please try again.", cause);

export const SubscriptionInactiveError = () =>
  new AppError(
    "subscription_inactive",
    "Business subscription is inactive. Please reactivate first.",
  );

export const ApplicationNotFoundError = () =>
  new AppError("application_not_found", "Seller application not found.");

export const PaymentNotFoundError = () =>
  new AppError("payment_not_found", "Payment record not found.");

export const BranchLocationNotSetError = () =>
  new AppError(
    "branch_location_not_set",
    "This seller has not set their branch location yet.",
  );

export const StoreNotFoundError = () =>
  new AppError("store_not_found", "Store not found or inactive.");

export const StoreNotAcceptingOrdersError = () =>
  new AppError(
    "store_not_accepting_orders",
    "This store is not taking online orders right now. The seller's plan may have ended. Please try again later or message the seller.",
  );

export const NetworkError = () =>
  new AppError("network", "No internet connection. Please check your network.");

export const DatabaseFunctionMissingError = () =>
  new AppError(
    "database_function_missing",
    "Database function is missing. Please re-run the latest migration in Supabase, then try again.",
  );

export const UnknownError = (cause?: unknown, detail?: string) =>
  new AppError(
    "unknown",
    detail ?? "Something went wrong. Please try again.",
    cause,
  );

// ─────────────────────────────────────────
// MAP ERROR
// ─────────────────────────────────────────

type SupabaseLikeError = {
  message?: unknown;
  name?: unknown;
  code?: unknown;
  status?: unknown;
  statusCode?: unknown;
  __isAuthError?: unknown;
  __isStorageError?: unknown;
};

function messageOf(error: unknown): string {
  if (typeof error === "string") return error;
  const candidate = (error as SupabaseLikeError | null)?.message;
  if (typeof candidate === "string") return candidate;
  return String(error ?? "");
}

function isAuthError(error: unknown): boolean {
  const e = error as SupabaseLikeError | null;
  return (
    e?.__isAuthError === true ||
    e?.name === "AuthApiError" ||
    e?.name === "AuthError"
  );
}

function isStorageError(error: unknown): boolean {
  const e = error as SupabaseLikeError | null;
  return e?.__isStorageError === true || e?.name === "StorageApiError";
}

/** Postgrest errors carry a SQLSTATE-ish `code` and no auth/storage marker. */
function isPostgrestError(error: unknown): boolean {
  const e = error as SupabaseLikeError | null;
  return (
    !!e && typeof e.code === "string" && !isAuthError(e) && !isStorageError(e)
  );
}

/**
 * Normalizes any thrown value into an {@link AppError}.
 * Always call this at the datasource boundary.
 */
export function mapError(error: unknown): AppError {
  if (error instanceof AppError) return error;

  const rawMessage = messageOf(error);
  if (rawMessage.toLowerCase().includes("supabase is not configured")) {
    return new AppError(
      "configuration",
      "Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY, then restart Expo.",
      error,
    );
  }

  if (isAuthError(error)) return fromAuth(error);
  if (isStorageError(error)) return fromStorage(error);
  if (isPostgrestError(error)) return fromPostgrest(error);

  const msg = rawMessage.toLowerCase();
  if (
    msg.includes("socket") ||
    msg.includes("network") ||
    msg.includes("connection")
  ) {
    return NetworkError();
  }

  return UnknownError(error);
}

function fromAuth(error: unknown): AppError {
  const msg = messageOf(error).toLowerCase();
  const code = (error as SupabaseLikeError | null)?.code;

  if (
    code === "email_not_confirmed" ||
    msg.includes("email not confirmed") ||
    msg.includes("email_not_confirmed")
  ) {
    return EmailNotConfirmedError();
  }
  if (
    msg.includes("database error saving new user") ||
    msg.includes("database error creating new user")
  ) {
    return UnknownError(
      error,
      "Supabase could not save your MAVORA profile during signup. Check the auth profile-sync trigger and migrations in the connected Supabase project.",
    );
  }
  if (
    msg.includes("invalid login credentials") ||
    msg.includes("invalid credentials")
  ) {
    return InvalidCredentialsError();
  }
  if (
    (msg.includes("email") && msg.includes("already")) ||
    msg.includes("user already registered") ||
    msg.includes("user_already_exists")
  ) {
    return EmailAlreadyExistsError();
  }
  if (msg.includes("password") && (msg.includes("weak") || msg.includes("at least"))) {
    return ValidationError("Your password does not meet the password requirements.");
  }
  if (msg.includes("rate limit") || msg.includes("too many requests")) {
    return RateLimitExceededError();
  }
  if (msg.includes("jwt expired") || msg.includes("not authenticated")) {
    return SessionExpiredError();
  }
  return UnknownError(error);
}

function fromPostgrest(error: unknown): AppError {
  const raw = messageOf(error);
  const msg = raw.toLowerCase();

  if (msg.includes("business_member_limit_reached")) {
    return ValidationError(
      "You reached the staff limit for your plan. Upgrade your plan to add more staff.",
    );
  }
  if (msg.includes("business_owner_required")) {
    return ValidationError("Only a business owner can manage staff.");
  }
  if (msg.includes("business_owner_is_implicit_member")) {
    return ValidationError("The business owner already has full access.");
  }
  if (msg.includes("staff_permission_denied")) {
    return new AppError(
      "staff_permission_denied",
      "You do not have permission to do this.",
    );
  }
  if (msg.includes("staff_not_found")) {
    return new AppError("staff_not_found", "That staff member was not found.");
  }
  if (msg.includes("invalid_staff_role")) {
    return ValidationError("Choose a valid staff role.");
  }
  if (msg.includes("invalid_staff_permission")) {
    return ValidationError("Choose a valid staff permission.");
  }
  if (msg.includes("branch_not_assigned") || msg.includes("staff_branch_consistency")) {
    return new AppError(
      "branch_not_assigned",
      "This staff member is not assigned to that branch.",
    );
  }
  if (msg.includes("branch_not_found")) {
    return new AppError("branch_not_found", "That branch was not found.");
  }
  if (msg.includes("not_authenticated")) {
    return UnauthenticatedError();
  }
  if (msg.includes("business_not_found")) {
    return ValidationError("Business not found.");
  }
  if (msg.includes("member_not_found")) {
    return ValidationError(
      "No MAVORA account uses that email yet. Create an invite link instead.",
    );
  }
  if (msg.includes("business_member_not_found")) {
    return ValidationError("That staff member was not found.");
  }
  if (
    msg.includes("invalid_member_role") ||
    msg.includes("invalid_member")
  ) {
    return ValidationError("Enter valid staff details.");
  }
  if (msg.includes("staff_invite_not_found") || msg.includes("invalid_staff_invite")) {
    return ValidationError("This invite link is invalid.");
  }
  if (msg.includes("invalid_staff_invite_branch")) {
    return ValidationError("Choose a valid branch for this staff.");
  }
  if (msg.includes("staff_invite_expired")) {
    return ValidationError(
      "This invite link has expired. Ask the seller for a new link.",
    );
  }
  if (msg.includes("staff_invite_revoked")) {
    return ValidationError("This invite link was cancelled by the seller.");
  }
  if (msg.includes("staff_invite_already_accepted")) {
    return ValidationError("This invite link was already used.");
  }
  if (msg.includes("staff_invite_email_mismatch")) {
    return ValidationError(
      "This invite was sent to a different email. Sign in with that email to accept it.",
    );
  }
  if (msg.includes("staff_invite_declined")) {
    return ValidationError("This invite was declined.");
  }
  if (msg.includes("staff_invite_already_exists")) {
    return ValidationError(
      "A pending invitation already exists for this email address.",
    );
  }
  if (msg.includes("staff_already_exists")) {
    return ValidationError(
      "This person is already a staff member of this business.",
    );
  }
  if (msg.includes("product_image_limit_reached")) {
    return ValidationError(
      "You reached the photo limit for your plan. Remove a photo or upgrade your plan to add more.",
    );
  }
  if (msg.includes("product_limit_reached")) {
    return ValidationError(
      "You reached the product limit for your plan. Upgrade your plan to add more products.",
    );
  }
  if (msg.includes("branch_limit_reached")) {
    return ValidationError(
      "You reached the branch limit for your plan. Upgrade your plan to add more branches.",
    );
  }
  if (msg.includes("messaging_not_available") || msg.includes("messaging is not available")) {
    return ValidationError(
      "This seller does not accept messages on the current plan.",
    );
  }
  if (msg.includes("duplicate_message")) {
    return ValidationError("Please wait a moment before sending the same message again.");
  }
  if (msg.includes("online orders are not available"))
    return StoreNotAcceptingOrdersError();
  if (msg.includes("booking is not enabled"))
    return ValidationError("This store is not taking bookings right now.");
  if (msg.includes("insufficient stock")) return InsufficientStockError();
  if (msg.includes("not available at this branch"))
    return ItemNotAvailableError();
  if (msg.includes("branch not found or inactive"))
    return BranchInactiveError();
  if (msg.includes("no delivery zone")) return NoDeliveryZoneError();
  if (msg.includes("subscription is not active") || msg.includes("subscription_inactive"))
    return SubscriptionInactiveError();
  if (msg.includes("your subscription has ended"))
    return SubscriptionInactiveError();
  if (msg.includes("application not found")) return ApplicationNotFoundError();
  if (msg.includes("payment record not found")) return PaymentNotFoundError();
  if (msg.includes("branch location not set"))
    return BranchLocationNotSetError();
  if (
    msg.includes("could not find the function") ||
    (msg.includes("function") && msg.includes("does not exist"))
  ) {
    return DatabaseFunctionMissingError();
  }
  if (msg.includes("too many requests") || msg.includes("rate limit")) {
    return RateLimitExceededError();
  }
  if (msg.includes("invalid payment method")) {
    return ValidationError("Selected payment method is not supported yet.");
  }

  return UnknownError(error, raw);
}

function fromStorage(error: unknown): AppError {
  const msg = messageOf(error).toLowerCase();
  if (msg.includes("too large") || msg.includes("413"))
    return FileTooLargeError();
  if (msg.includes("mime") || msg.includes("content-type"))
    return InvalidFileTypeError();
  return UploadFailedError(error);
}
