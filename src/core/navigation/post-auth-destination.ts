import type { Href } from "expo-router";

const customerNavigationRoutes = [
  "/market",
  "/cart",
  "/orders",
  "/addresses",
  "/messages",
  "/profile",
] as const;

type CustomerNavigationRoute = (typeof customerNavigationRoutes)[number];

const STAFF_INVITE_PATH_PATTERN = /^\/staff-invite\/([A-Za-z0-9-]{4,128})$/;

export function getPostAuthDestination(
  destination: string | string[] | undefined,
): CustomerNavigationRoute | string {
  const requestedPath = Array.isArray(destination) ? destination[0] : destination;
  if (!requestedPath) return "/market";
  if (customerNavigationRoutes.includes(requestedPath as CustomerNavigationRoute)) {
    return requestedPath as CustomerNavigationRoute;
  }
  if (STAFF_INVITE_PATH_PATTERN.test(requestedPath)) {
    return requestedPath;
  }
  return "/market";
}

/** Turns a validated return path into a typed route target. */
export function getPostAuthHref(
  destination: string | string[] | undefined,
): Href {
  const path = getPostAuthDestination(destination);
  const inviteMatch = STAFF_INVITE_PATH_PATTERN.exec(path);
  if (inviteMatch) {
    return {
      pathname: "/staff-invite/[code]",
      params: { code: inviteMatch[1] },
    };
  }
  return path as CustomerNavigationRoute;
}

export function isStaffInviteDestination(destination: string): boolean {
  return STAFF_INVITE_PATH_PATTERN.test(destination);
}
