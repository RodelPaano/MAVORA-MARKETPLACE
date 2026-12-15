import { CommandBus } from "../cqrs/command/command_bus";
import { QueryBus } from "../cqrs/query/query_bus";
import type { ICommandDispatcher } from "../cqrs/command/i_command_bus";
import type { IQueryDispatcher } from "../cqrs/query/i_query_bus";

// Core Service Implementations
import { DeviceSecurityServiceImpl } from "../services/security/device_security_service_impl";
import { LocationServiceImpl } from "../services/location/location_service_impl";

// Core Service Contracts
import type { IDeviceSecurityService } from "../services/security/i_device_security_service";
import type { ILocationService } from "../services/location/i_location_service";
import type { ISessionScopedService } from "../session/i_session_scoped_service";

// Re-export so existing imports from the locator keep working
export type { ISessionScopedService };

// --------------------------------------------------
// CQRS INFRASTRUCTURE
// --------------------------------------------------

// Full buses: use these in bootstrap only (register and lock).
export const commandBus = new CommandBus();
export const queryBus = new QueryBus();

// Narrow views: features should use these. They can only execute().
export const commandDispatcher: ICommandDispatcher = commandBus;
export const queryDispatcher: IQueryDispatcher = queryBus;

// --------------------------------------------------
// CORE APPLICATION SERVICES
// --------------------------------------------------

export const deviceSecurityService: IDeviceSecurityService =
  DeviceSecurityServiceImpl.getInstance();

export const locationService: ILocationService =
  LocationServiceImpl.getInstance();

// --------------------------------------------------
// SESSION CLEANUP REGISTRY
// --------------------------------------------------

const sessionScopedServices = new Set<ISessionScopedService>();
let sessionRegistryLocked = false;

export function registerSessionScopedService(
  service: ISessionScopedService,
): void {
  if (sessionRegistryLocked) {
    throw new Error(
      "Session registry is locked: cannot register after bootstrap.",
    );
  }
  if (!service || typeof service.clearSessionState !== "function") {
    throw new Error(
      "registerSessionScopedService: service must implement clearSessionState().",
    );
  }
  sessionScopedServices.add(service);
}

export function unregisterSessionScopedService(
  service: ISessionScopedService,
): void {
  if (sessionRegistryLocked) {
    throw new Error(
      "Session registry is locked: cannot unregister after bootstrap.",
    );
  }
  sessionScopedServices.delete(service);
}

// Location state is cleaned like every other session-scoped service.
registerSessionScopedService({
  clearSessionState: () => locationService.clearCache(),
});

/**
 * Clears session-specific in-memory state.
 * Call after logout or session expiration.
 * Runs every cleanup even if some fail, then throws a generic error.
 */
export async function clearSessionScopedState(): Promise<void> {
  const services = [...sessionScopedServices];

  const results = await Promise.allSettled(
    // The async wrapper turns synchronous throws into rejections.
    services.map(async (service) => service.clearSessionState()),
  );

  const failures = results.filter((r) => r.status === "rejected");

  if (failures.length > 0) {
    // Generic on purpose: no service names, no error details.
    throw new Error(
      `Failed to clear ${failures.length} session-scoped service(s).`,
    );
  }
}

// --------------------------------------------------
// APPLICATION LIFECYCLE
// --------------------------------------------------

/**
 * Locks CQRS handler registration and the session registry.
 * Call once, after every handler and session-scoped service is registered.
 * Safe to call more than once.
 */
export function lockServiceLocator(): void {
  commandBus.lock();
  queryBus.lock();
  sessionRegistryLocked = true;
}

/** True only when both buses and the session registry are locked. */
export function isServiceLocatorLocked(): boolean {
  return commandBus.isLocked && queryBus.isLocked && sessionRegistryLocked;
}
