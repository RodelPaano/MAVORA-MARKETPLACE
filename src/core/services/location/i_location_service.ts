export type LocationCoordinates = {
  latitude: number;
  longitude: number;
};

export interface ILocationService {
  getCurrentLocation(): Promise<LocationCoordinates>;

  /**
   * Invalidates any in-flight location request and clears session state.
   * Called on logout or session expiry.
   */
  clearCache(): void;
}
