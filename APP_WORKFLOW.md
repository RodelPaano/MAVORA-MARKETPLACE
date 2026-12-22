# StartApp Web and Mobile Workflow

This document describes the Expo project in this folder (`expo_version`) as it
is currently implemented. It does not describe the separate Flutter project.
The workflow below is based on route files and their connected providers,
controllers, and data services; a route existing does not mean its complete
business flow has been implemented or tested.

## 1. App entry and shared platforms

The project uses Expo Router (`expo-router/entry`) and keeps route files under
`app/`. The web and native apps share this route tree and most React Native
screens and feature code:

```text
Expo launch
  └─ app/_layout.tsx
       ├─ AuthProvider
       ├─ ThemeProvider and StatusBar
       └─ RootNavigator
            └─ Expo Router Stack
                 ├─ app/index.tsx
                 └─ route groups: (guest), (auth), (customer), (seller), (admin)
```

- Web starts through the Expo web target and is served by Metro.
- Android/iOS use the same Expo Router entry point and React Native screens.
- Platform-specific files can adapt a component where needed (for example,
  React Native's `.web.tsx` resolution).
- The project has an Android native directory. The repository's `.gitignore`
  also lists `/android` as generated native output, so its tracking/regeneration
  policy should be made consistent.

The customer and admin route groups provide headerless stacks. The seller
route group wraps its stack in a responsive workspace shell: web viewports at
1024px and wider use a persistent side navigation, while smaller screens use
a menu button that opens the same navigation as a drawer.

The seller navigation reads each accessible business's active subscription
features from the database. Plan-specific tools are shown only when included
in at least one linked business plan, and the workspace accent follows the
highest available tier. Subscription feature data is returned by the
membership-checked `get_seller_subscription_overview` RPC added in migration
`0040_seller_subscription_overview.sql`.

## 2. Route groups and intended user areas

The route files indicate these user-facing areas:

| Route group | Example routes | Purpose indicated by the routes |
|---|---|---|
| Root | `/`, `/explore` | Public entry and exploration |
| `(guest)` | `/products`, `/stores`, `/product/[productId]`, `/store/[storeId]` | Browse the marketplace without signing in |
| `(auth)` | `/sign-in`, `/sign-up`, `/apply-seller` | Sign-in, customer registration, seller application |
| `(customer)` | `/home`, `/cart`, `/checkout/[branchId]`, `/orders`, `/profile`, `/messages`, `/notifications` | Customer shopping and account area |
| `(seller)` | `/dashboard`, `/products`, `/inventory`, `/orders`, `/customers`, `/analytics`, `/settings` | Seller operations |
| `(admin)` | `/dashboard`, `/users`, `/businesses`, `/categories`, `/orders`, `/applications` | Platform administration |

Parentheses identify Expo Router groups and are not part of the URL. Dynamic
segments such as `[productId]` and `[orderId]` represent route parameters.

## 3. Authentication and navigation as currently wired

The root `AuthProvider` initializes auth state from the Supabase client:

```text
AuthProvider mounts
  ├─ Supabase unavailable → skip session listener
  └─ Supabase available
       ├─ getSession()
       └─ subscribe to auth-state changes
            ├─ no session → clear role and finish loading
            └─ session found → load current profile
                 ├─ active profile with a supported role → set role
                ├─ customer owning or belonging to a business → enable seller workspace access
                 ├─ suspended profile → keep role unset and show account recovery
                 └─ missing/invalid profile → keep role unset and show the error
```

`RootNavigator` waits while `isLoading` is true. Once loading finishes, it
checks the current route group:

- Unauthenticated users visiting `(customer)`, `(seller)`, or `(admin)` are
  redirected to `/sign-in` with a safe return destination. The sign-in screen
  identifies the protected area and returns the user there after successful
  authentication.
- A user in `(admin)` whose role is not `admin` is redirected to `/`.
- A user in `(seller)` without an approved seller role, business ownership, or
  an active business membership is redirected to `/`.
- A user in `(customer)` whose role is not `customer` is redirected to `/`.
- A signed-in customer visiting `/` is sent to `/market`; sellers and admins
  are sent to their respective dashboards.
- A signed-in user whose profile/role cannot be loaded sees an account recovery
  screen with the backend error, a retry action, and a sign-out action.
- Other routes are not redirected by these checks unless noted above.

The current root route (`app/index.tsx`) renders
`src/app-screens/guest-home-screen.tsx`. The `(customer)/index.tsx` route
redirects to `/`, which currently points back to the root public screen.

### Intended feature/data flow

The intended architecture separates presentation, business rules, and data
access. Providers are presentation state/context; they should not own Supabase
access, database queries, or business validation.

```text
Screen
  └─ Presentation hook/controller
       ├─ reads and exposes presentation state/results
       └─ invokes a use case for an action
            └─ Use case
                 ├─ validates input and applies business rules
                 └─ Repository contract
                      └─ Repository implementation
                           ├─ maps/coordinates domain and data representations
                           └─ Data source
                                └─ configured database client (e.g. Supabase)
```

In this design:

- Configuration and the database client belong at the data-access boundary and
  are used by data sources, not by presentation providers.
- A data source is the layer that performs database/network operations.
- A repository implementation coordinates data-source calls and converts
  request/response data to the representations expected by the application
  and domain. Mappers handle explicit model/entity or DTO conversions where
  appropriate.
- Use cases own business validation and rules; they depend on repository
  contracts, not on Supabase or presentation code.
- The presentation layer renders state and initiates actions through its
  chosen hooks/controllers. The exact division of callbacks between hooks,
  controllers, and providers is still being decided and should not be assumed
  from the current code.
- CQRS commands/queries, handlers, and result types can shape application
  requests and responses where that pattern is used. They should not move
  database access or business rules into providers.

This is the target architecture, not a claim that every current feature
already follows it.

### Current implementation gaps

The current auth provider imports both `supabase` and `AuthController`, and the
controller also queries Supabase directly for profile reads. This differs from
the intended separation above: data access should be performed by a data
source through a repository, with business behavior in a use case. Refactor
this as an end-to-end feature flow rather than moving database logic into the
provider.

The `(auth)/sign-in.tsx` and `(auth)/sign-up.tsx` screens call `signIn` and
`signUp` on `useAuth()`. The provider routes those actions through
`AuthController`; data access remains behind the auth use cases, repository,
and data sources. Auth role values use the same lowercase strings as the
`profiles.role` database constraint. Missing or unsupported roles do not
silently become `customer`, and the unused duplicate login/register screen
components have been removed.

The sign-in screen also checks MFA assurance before navigating to the requested
destination. Keep authentication, profile loading, suspension handling, and
role-gated routing covered together in end-to-end testing.

Sign-up creates the Supabase Auth user with name and phone metadata; the
database trigger in `supabase/migrations/0001_profiles_auth_sync.sql` creates
the corresponding `public.profiles` row. Do not insert privileged profile
fields from the client. If email confirmation is enabled, the user must verify
their address before signing in. Sign-in and immediate-session sign-up now wait
for the profile and role check before navigating. Auth-state callbacks defer
profile queries until after the Supabase callback returns. If authentication
succeeds but the profile cannot be loaded, the app shows the error and offers a
profile retry or sign-out instead of silently routing the user away.

For signup/profile failures, verify that the app points to the intended
Supabase project, that `EXPO_PUBLIC_SUPABASE_URL` and
`EXPO_PUBLIC_SUPABASE_ANON_KEY` are configured, and that the profile-sync and
profile-access migrations are applied there. The UI can identify common
configuration, confirmation, duplicate-account, and profile-trigger errors;
it cannot repair a missing or misconfigured database trigger automatically.

## 4. Public marketplace browsing flow

The root route renders `GuestHomeScreen`. A separate guest-group index also
contains a guest-home implementation. The latter is wired as follows:

```text
app/(guest)/index.tsx
  └─ GuestHomeControllerProvider
       └─ useGuestHome
            └─ GetGuestHomeUseCase
                 └─ GuestHomeRepositoryImpl
                      └─ GuestHomeService
                           └─ Supabase queries
```

The guest home controller manages search text and selected category, filters
the product list, and exposes refresh. The screen presents loading, a retry
state on error, and otherwise categories, stores, products, and navigation
components.

The service requests categories, active stores, active products, and store and
product counts from Supabase. Because the current Supabase client may be
unconfigured, browsing requires valid public Supabase configuration unless a
specific screen supplies fallback data. The error/loading UX should be verified
in both configured and unconfigured environments.

## 5. Customer, seller, and admin workflows

The route tree describes the following likely journeys, but several screens
remain placeholders or redirects:

```text
Guest → browse products/stores → Product Details ↔ Storefront
Guest → sign up/sign in → (auth/provider wiring incomplete) customer area
Customer → product/store → cart → checkout → orders
Seller → dashboard → products/inventory → orders/customers/analytics
Admin → dashboard → users/businesses/categories/orders/applications
```

The route names establish the intended feature areas, not proof that each
journey works. For example, some dashboard routes render descriptive
`FeatureScreen` placeholders, and the customer index redirects to `/market`.
Check each route's screen, data source, and navigation action
before treating these workflows as complete.

The public product detail route loads the active product, images, branch-level
selling prices and stock, and its business summary. The business card opens a
storefront route showing the business description, active branches, and active
products; product and store cards link to these explicit marketplace routes to
avoid ambiguity between the guest and customer route groups. Customers choose
a quantity and a specific branch offer on Product Details; the guarded
`add_to_cart` RPC creates or increments the branch-scoped cart item atomically
and checks current stock.

The customer Cart screen reads the signed-in customer's `carts` and
`cart_items`, groups items by branch, and allows quantity changes or removal.
Customers can select individual items or mark/unmark all, then check out only
the selected items for a branch. Unselected items remain in the cart after a
successful order; this is handled by the membership-checked
`place_selected_cart_order` RPC in migration
`0041_selected_cart_item_checkout.sql`. Migration
`0042_fix_place_order_return_type.sql` fixes the order RPC's composite return
shape and must also be applied for order placement to complete successfully.
Checkout supports branch-enabled pickup/delivery, saved or newly entered
delivery addresses with current-location coordinates, cash at fulfillment, and
seller-configured wallet methods. For wallet payments, the seller's account
name, account number and/or QR code are shown; the customer uploads a receipt
before placing the order. The `place_order` RPC recalculates totals and stock,
records the selected wallet provider, marks the payment pending verification,
and clears that branch's cart in the same transaction. Sellers can configure
cash payment, delivery availability/fees, and multiple wallet providers in
Business Settings and review/approve or reject uploaded payment receipts from
Seller Orders. Seller Orders also lets business members approve pending orders,
which moves them to confirmed through the guarded order-status RPC.

The Orders screen loads up to 100 of the customer's orders, separates active
orders from history, and offers cancellation only while an order is pending.
Cancellation and seller approval use the guarded `update_order_status` RPC.
These checkout, wallet, receipt-storage, and seller-order flows require
applying migrations `0036_cart_checkout_and_wallets.sql`,
`0041_selected_cart_item_checkout.sql`,
`0042_fix_place_order_return_type.sql`, and
`0043_fix_order_status_updates.sql` to the hosted project. Migration
`0044_test_only_seller_self_approval.sql` adds a server-side setting for
development-only self-approval; it is disabled by default and should remain
disabled in production. No remote migration has been applied by this
implementation.

The seller dashboard loads the signed-in user's owned and member businesses and
links to product, order, branch, and business settings workflows. Active
business members can view their business orders and order items; payment
receipt review remains restricted to the business owner and administrators.
Seller business settings list businesses owned by the signed-in user and
businesses where the
user is a member. Owners can invite existing users as staff or additional
owners through guarded RPCs. The Branches screen creates
locations through an atomic RPC, marks the first branch as the main branch,
and supports pausing or reactivating branches. The Starter and Starter Trial
plans include three branches total; branch and product limits are checked in
the database. The Products screens support branch-specific price and stock,
categories, visibility, and compressed product-image uploads. Image and
branch writes are protected by database membership checks and RLS.

These seller management flows require applying
`supabase/migrations/0037_business_memberships_and_starter_branches.sql`.
Neither migration `0036` nor `0037` has been applied to a hosted database by
this implementation. Business payment methods remain owner-only; team members
can manage branch and product data but do not receive payment-configuration
access.

## 6. Cross-platform runtime flow

```text
Web browser
  └─ Expo web entry → Metro bundle → React Native Web rendering

Android/iOS
  └─ Expo Go or development build → Expo Router entry → native rendering

Both
  └─ shared route screens → feature logic → Supabase/services
```

`Web Bundled` in the terminal confirms that Metro produced a web bundle. It
does not confirm that the browser rendered the intended screen, that
authentication succeeded, or that API-backed features work. Validate the
visible route and browser console as well as native behavior on a device or
emulator.

## 7. Recommended implementation order

1. Make TypeScript compile and resolve all broken imports before extending
   features.
2. Agree on the presentation-layer responsibility split between hooks,
   controllers, and providers; keep Supabase/data access out of providers.
3. Refactor one auth vertical slice through presentation → use case →
   repository → data source, preserving business rules in use cases and
   database operations in data sources.
4. Decide the canonical public entry route and customer landing route; verify
   redirects for guest, customer, seller, and admin states.
5. Pick one consistent feature structure and filename convention, then apply
   it incrementally instead of moving every file at once.
6. Replace placeholder screens and mock identifiers with real feature
   workflows, beginning with one vertical slice (for example, browse product →
   product details).
7. Add tests for route guards and auth states, plus a web smoke test and a
   native-device/emulator check.
8. Keep this workflow document updated when routes or role rules change.

## 8. Source map

- Root navigation and route guards: [`app/_layout.tsx`](./app/_layout.tsx)
- Public root route: [`app/index.tsx`](./app/index.tsx)
- Expo Router route definitions: [`app/`](./app/)
- Auth state provider: [`src/features/auth/presentation/providers/auth-provider.tsx`](./src/features/auth/presentation/providers/auth-provider.tsx)
- Sign-in route: [`app/(auth)/sign-in.tsx`](./app/(auth)/sign-in.tsx)
- Sign-up route: [`app/(auth)/sign-up.tsx`](./app/(auth)/sign-up.tsx)
- Guest home route: [`app/(guest)/index.tsx`](./app/(guest)/index.tsx)
- Guest home controller: [`src/features/guest-home/presentation/controllers/guest-home.controller.ts`](./src/features/guest-home/presentation/controllers/guest-home.controller.ts)
- Guest home data hook: [`src/features/guest-home/presentation/hooks/use-guest-home.ts`](./src/features/guest-home/presentation/hooks/use-guest-home.ts)
- Guest home data service: [`src/features/guest-home/data/services/guest-home.service.ts`](./src/features/guest-home/data/services/guest-home.service.ts)
- Customer cart screen: [`app/(customer)/cart.tsx`](./app/(customer)/cart.tsx)
- Customer cart service and hook: [`src/features/cart/data/cart-service.ts`](./src/features/cart/data/cart-service.ts), [`src/features/cart/presentation/use-cart.ts`](./src/features/cart/presentation/use-cart.ts)
- Checkout route and data service: [`app/(customer)/checkout/[branchId].tsx`](./app/(customer)/checkout/[branchId].tsx), [`src/features/cart/data/checkout-service.ts`](./src/features/cart/data/checkout-service.ts)
- Seller payment settings and order review: [`src/features/seller/presentation/screens/business-settings-screen.tsx`](./src/features/seller/presentation/screens/business-settings-screen.tsx), [`src/features/seller/presentation/screens/seller-order-details-screen.tsx`](./src/features/seller/presentation/screens/seller-order-details-screen.tsx)
- Customer orders screen: [`app/(customer)/orders.tsx`](./app/(customer)/orders.tsx)
- Customer order service and hook: [`src/features/orders/data/customer-orders-service.ts`](./src/features/orders/data/customer-orders-service.ts), [`src/features/orders/presentation/use-customer-orders.ts`](./src/features/orders/presentation/use-customer-orders.ts)
