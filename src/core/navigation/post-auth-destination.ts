const customerNavigationRoutes = [
  "/market",
  "/cart",
  "/orders",
  "/addresses",
  "/messages",
  "/profile",
] as const;

type CustomerNavigationRoute = (typeof customerNavigationRoutes)[number];

export function getPostAuthDestination(
  destination: string | string[] | undefined,
): CustomerNavigationRoute {
  const requestedPath = Array.isArray(destination) ? destination[0] : destination;
  return customerNavigationRoutes.find((route) => route === requestedPath) ?? "/market";
}
