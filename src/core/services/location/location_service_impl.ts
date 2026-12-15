import { AppError, UnknownError } from "@/core/errors/app-error";
import { logger } from "@/core/logger";
import * as Location from "expo-location";
import {
  ILocationService,
  LocationCoordinates,
} from "./i_location_service";

function isValidCoordinates(latitude: number, longitude: number): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

export class LocationServiceImpl implements ILocationService {
  /**
   * Incremented by clearCache(). A request that started in an older
   * session version is discarded instead of being returned.
   */
  private sessionVersion = 0;

  async getCurrentLocation(): Promise<LocationCoordinates> {
    const versionAtStart = this.sessionVersion;

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== Location.PermissionStatus.GRANTED) {
        logger.warn("Location permission was denied.");
        throw UnknownError(undefined, "Location permission was denied.");
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      // The user logged out while we were waiting for the GPS.
      if (versionAtStart !== this.sessionVersion) {
        throw UnknownError(undefined, "Location request was cancelled.");
      }

      // Android reports `mocked: true` when a fake-GPS app is used.
      // Allowed in development so emulators keep working.
      if (!__DEV__ && location.mocked === true) {
        logger.warn("Mock location was rejected.");
        throw UnknownError(undefined, "Mock location is not allowed.");
      }

      const { latitude, longitude } = location.coords;

      if (!isValidCoordinates(latitude, longitude)) {
        throw UnknownError(undefined, "Received invalid coordinates.");
      }

      return { latitude, longitude };
    } catch (error) {
      // Never log the coordinates themselves.
      logger.error("Error getting current location:", { error });
      // If it's already an AppError, rethrow; otherwise wrap
      if (error instanceof AppError) {
        throw error;
      }
      throw UnknownError(error, "Failed to get current location.");
    }
  }

  /**
   * Called on logout or session expiry.
   * This service stores nothing, so the only thing to clear is any request
   * still running. If you later add watchPositionAsync or a cached position,
   * stop the watcher and null the cache here too.
   */
  clearCache(): void {
    this.sessionVersion += 1;
  }

  // Singleton pattern
  private static instance: LocationServiceImpl;

  private constructor() {}

  /** Get the singleton instance */
  public static getInstance(): LocationServiceImpl {
    if (!LocationServiceImpl.instance) {
      LocationServiceImpl.instance = new LocationServiceImpl();
    }
    return LocationServiceImpl.instance;
  }
}

// Export a singleton instance for convenience
export const locationService = LocationServiceImpl.getInstance();
